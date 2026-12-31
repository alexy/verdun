import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { test } from 'node:test'
import { createVerdunWorkspaceCodeStore } from '@querygraph/verdun/accounts/workspaces'

const schema = {
  workspaces: 'team', members: 'team_member', invitations: 'team_invite',
  workspaceKey: 'team_id', ownerKey: 'owner_id', primaryKey: 'lead_id',
  primaryRole: 'lead', memberRole: 'guest', tokenPrefix: 'team_',
}
const store = createVerdunWorkspaceCodeStore(schema)

test('issues unique private codes and binds the normalized recipient', async () => {
  const calls = []
  const sql = { async query(text, params) { calls.push({ text, params }); return [{ id: 'invite' }] } }
  const input = { workspaceId: 'team-a', email: ' Member@example.test ', preset: 'reader', permissions: { read: true }, expiresAt: null }
  const first = await store.issue(sql, input)
  const second = await store.issue(sql, input)
  assert.notEqual(first.token, second.token)
  assert.match(first.token, /^team_[a-f0-9]{64}$/)
  assert.equal(calls[0].params[1], 'member@example.test')
  assert.equal(calls[0].params[4], createHash('sha256').update(first.token).digest('hex'))
  assert(!JSON.stringify(calls).includes(first.token))
})

test('a mismatched email or absent code never grants membership', async () => {
  for (const [rows, error] of [[[], 'invalid'], [[{ email: 'other@example.test' }], 'wrong_email']]) {
    const sql = { async query(text) { assert.match(text, /^select /); return rows } }
    const result = await store.accept(sql, 'code', { id: 'member', email: 'member@example.test' }, () => assert.fail())
    assert.deepEqual(result, { error })
  }
})

test('scopes updates and revocation to a single workspace and checks grant types', async () => {
  const member = { account_id: 'member', role: 'guest' }
  const calls = []
  const sql = { async query(text, params) { calls.push(params); return [] } }
  assert.throws(() => createVerdunWorkspaceCodeStore({ ...schema, members: 'team member' }), /invalid_workspace_identifier/)
  await assert.rejects(store.updateMember(sql, 'team-a', member, { can_read: 'false' }), /invalid_workspace_grants/)
  await assert.rejects(store.updateMember(sql, 'team-a', member, { 'can read': true }), /invalid_workspace_identifier/)
  assert.equal(await store.updateMember(sql, 'team-a', member, { can_read: false }), null)
  assert.equal(await store.revokeInvitation(sql, 'team-b', 'invite'), false)
  assert.deepEqual(calls, [['team-a', 'member', 'guest', false], ['team-b', 'invite']])
})
