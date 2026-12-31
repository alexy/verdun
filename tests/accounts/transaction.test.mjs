import { withVerdunAccountTransaction } from '@querygraph/verdun/accounts/store'
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import test from 'node:test'

const queries = []
export class Client {
  constructor({ connectionString }) { assert.equal(connectionString, 'postgres://fixture') }
  async connect() { queries.push('connect') }
  async query(text, params) {
    queries.push(text)
    return { rows: [{ value: params?.[0] }] }
  }
  async end() { queries.push('end') }
}

const hooks = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === '@neondatabase/serverless') return { url: import.meta.url, shortCircuit: true }
    return nextResolve(specifier, context)
  },
})
const env = { DATABASE_URL: 'postgres://fixture' }
test.after(() => hooks.deregister())
test.beforeEach(() => { queries.length = 0 })

test('returns query rows, commits and releases the connection', async () => {
  const result = await withVerdunAccountTransaction(env, sql => sql.query('select $1', [42]))
  assert.deepEqual(result, [{ value: 42 }])
  assert.deepEqual(queries, ['connect', 'begin', 'select $1', 'commit', 'end'])
})

test('callback failure rolls back prior writes and releases the connection', async () => {
  await assert.rejects(withVerdunAccountTransaction(env, async sql => {
    await sql.query('update plans')
    throw new Error('grant failed')
  }), /grant failed/)
  assert.deepEqual(queries, ['connect', 'begin', 'update plans', 'rollback', 'end'])
})

test('missing database configuration fails before connecting', async () => {
  await assert.rejects(withVerdunAccountTransaction({}, () => {}), /database_not_configured/)
  assert.deepEqual(queries, [])
})
