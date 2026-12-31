import { createHash, randomBytes } from 'node:crypto'
import type { VerdunAccountSql } from './store.js'

/**
 * Application tables can themselves be workspaces. This adapter is for
 * multi-workspace owners, a single primary member per workspace and explicit
 * codes. It never auto-joins accounts by email or writes a second membership.
 * Table and column names come from trusted application configuration.
 */
export type VerdunWorkspaceCodeSchema = {
  workspaces: string
  invitations: string
  members: string
  workspaceKey: string
  ownerKey: string
  primaryKey: string
  primaryRole: string
  memberRole: string
  tokenPrefix?: string
}

type Invitation = { id: string, email: string | null, preset: string, permissions: unknown }
type Member = { account_id: string, role: string }
type GrantFields = Record<string, boolean>

function identifier(name: string): string {
  if (!/^[a-z][a-z0-9_]{0,62}$/.test(name)) throw new Error('invalid_workspace_identifier')
  return name
}

function grants(fields: GrantFields) {
  const entries = Object.entries(fields)
  if (!entries.length || entries.some(([, value]) => typeof value !== 'boolean')) {
    throw new Error('invalid_workspace_grants')
  }
  return { columns: entries.map(([key]) => identifier(key)), values: entries.map(([, value]) => value) }
}

function tokenHash(token: string) {
  return createHash('sha256').update(token).digest('hex')
}

export function createVerdunWorkspaceCodeStore<
  WorkspaceRow extends { id: string },
  MemberRow extends Member,
  InvitationRow extends Invitation,
>(schema: VerdunWorkspaceCodeSchema) {
  const workspaces = identifier(schema.workspaces)
  const invitations = identifier(schema.invitations)
  const members = identifier(schema.members)
  const scope = identifier(schema.workspaceKey)
  const owner = identifier(schema.ownerKey)
  const primary = identifier(schema.primaryKey)
  const { primaryRole, memberRole, tokenPrefix = '' } = schema
  const pending = 'accepted_at is null and revoked_at is null and (expires_at is null or expires_at > now())'
  const invitationFields = `id, ${scope}, email, preset, permissions, expires_at, accepted_at, revoked_at, created_at`

  async function issue(sql: VerdunAccountSql, input: {
    workspaceId: string, email: string | null, preset: string, permissions: object, expiresAt: string | null
  }) {
    const token = tokenPrefix + randomBytes(32).toString('hex')
    const rows = await sql.query(
      `insert into ${invitations} (${scope}, email, preset, permissions, token_hash, expires_at)
       select id, $2, $3, $4::jsonb, $5, $6 from ${workspaces}
       where id = $1 and ($3::text <> $7 or ${primary} is null)
       returning ${invitationFields}`,
      [input.workspaceId, input.email?.trim().toLowerCase() || null, input.preset,
        JSON.stringify(input.permissions), tokenHash(token), input.expiresAt, primaryRole],
    ) as InvitationRow[]
    return rows[0] ? { invitation: rows[0], token } : null
  }

  async function accept(
    sql: VerdunAccountSql,
    token: string,
    account: { id: string, email: string },
    memberFields: (invitation: InvitationRow) => GrantFields,
  ): Promise<{ member: MemberRow, workspace: WorkspaceRow } | { error: 'invalid' | 'wrong_email' }> {
    const hash = tokenHash(token.trim())
    const [invitation] = await sql.query(
      `select ${invitationFields} from ${invitations} where token_hash = $1 and ${pending} limit 1`,
      [hash],
    ) as InvitationRow[]
    if (!invitation) return { error: 'invalid' }
    const email = account.email.trim().toLowerCase()
    if (invitation.email && invitation.email.toLowerCase() !== email) return { error: 'wrong_email' }
    const isPrimary = invitation.preset === primaryRole
    const { columns, values } = grants(memberFields(invitation))
    const permissions = typeof invitation.permissions === 'string'
      ? invitation.permissions : JSON.stringify(invitation.permissions)

    // The lookup above only prepares application grants. Recheck the same
    // invitation under a row lock before mutating anything. The workspace
    // update serializes competing primary claims, even for different codes.
    const rows = await sql.query(
      `with eligible as (
         select * from ${invitations}
         where token_hash = $1 and id = $2 and ${pending}
           and (email is null or lower(email) = $3)
           and preset = $4 and permissions = $5::jsonb
         for update
       ), bound as (
         update ${workspaces} w
         set ${primary} = case when $7 then $6 else w.${primary} end, updated_at = now()
         from eligible i
         where w.id = i.${scope} and w.${owner} <> $6
           and (case when $7 then w.${primary} is null else w.${primary} is distinct from $6 end)
         returning w.*
       ), consumed as (
         update ${invitations} i set accepted_at = now()
         from eligible e join bound w on w.id = e.${scope}
         where i.id = e.id
         returning i.*
       ), joined as (
         insert into ${members} (${scope}, account_id, role, invited_email, ${columns.join(', ')})
         select ${scope}, $6, $8, email, ${columns.map((_, i) => '$' + (9 + i)).join(', ')} from consumed
         on conflict (${scope}, account_id) do update set
           role = excluded.role, invited_email = excluded.invited_email,
           ${columns.map(column => `${column} = excluded.${column}`).join(', ')}
         returning *
       )
       select to_jsonb(m) as member, to_jsonb(w) as workspace
       from joined m join bound w on w.id = m.${scope}`,
      [hash, invitation.id, email, invitation.preset, permissions, account.id,
        isPrimary, isPrimary ? primaryRole : memberRole, ...values],
    ) as Array<{ member: MemberRow, workspace: WorkspaceRow }>
    return rows[0] ?? { error: 'invalid' }
  }

  async function member(sql: VerdunAccountSql, workspaceId: string, accountId: string): Promise<MemberRow | null> {
    const rows = await sql.query(
      `select * from ${members} where ${scope} = $1 and account_id = $2`,
      [workspaceId, accountId],
    ) as MemberRow[]
    return rows[0] ?? null
  }

  async function updateMember(
    sql: VerdunAccountSql, workspaceId: string, existing: MemberRow, fields: GrantFields,
  ): Promise<MemberRow | null> {
    const { columns, values } = grants(fields)
    const rows = await sql.query(
      `update ${members} set ${columns.map((column, i) => `${column} = $${i + 4}`).join(', ')}
       where ${scope} = $1 and account_id = $2 and role = $3 returning *`,
      [workspaceId, existing.account_id, existing.role, ...values],
    ) as MemberRow[]
    return rows[0] ?? null
  }

  async function revokeInvitation(sql: VerdunAccountSql, workspaceId: string, invitationId: string) {
    const rows = await sql.query(
      `update ${invitations} set revoked_at = now()
       where ${scope} = $1 and id = $2 and ${pending} returning id`,
      [workspaceId, invitationId],
    ) as Array<{ id: string }>
    return rows.length > 0
  }

  return { issue, accept, member, updateMember, revokeInvitation }
}
