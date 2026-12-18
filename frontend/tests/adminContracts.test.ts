import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { parseAuditEntry, parseManagedAccount, parseManagedProblem, parseMailRecord, parsePaged, parsePlatformSettings } from '../src/api/adminContracts.ts'

describe('Admin API response contracts', () => {
  it('parses paginated account summaries and nullable names', () => {
    assert.deepEqual(parsePaged({ items: [{ id: 'u1', role: 'Student', state: 'active', version: 2, name: null, email: 's@example.test' }], nextCursor: null }, parseManagedAccount), {
      items: [{ id: 'u1', role: 'Student', state: 'active', version: 2, name: null, email: 's@example.test' }], nextCursor: null,
    })
    assert.throws(() => parseManagedAccount({ id: 'u1', role: 'Admin', state: 'active', version: 1, email: 'a@example.test', name: null }))
  })

  it('parses settings while excluding unreturned secrets', () => {
    assert.deepEqual(parsePlatformSettings({ version: 3, enabledLanguages: ['python'], maxTimeMs: 1000, maxMemoryMiB: 128, aiEnabled: false, emailOptions: { welcome: true } }), {
      version: 3, enabledLanguages: ['python'], maxTimeMs: 1000, maxMemoryMiB: 128, aiEnabled: false, emailOptions: { welcome: true },
    })
    assert.throws(() => parsePlatformSettings({ version: 3, enabledLanguages: [], maxTimeMs: 1, maxMemoryMiB: 1, aiEnabled: 'no', emailOptions: {} }))
  })

  it('parses only safe admin problem, audit and mail list projections', () => {
    assert.deepEqual(parseManagedProblem({ id: 'p1', owner: 'u1', version: 1, status: 'draft', title: 'Pair sum', tags: ['math'], difficulty: 'easy' }), {
      id: 'p1', owner: 'u1', version: 1, status: 'draft', title: 'Pair sum', tags: ['math'], difficulty: 'easy',
    })
    assert.equal(parseAuditEntry({ id: 'a1', actor: 'u1', action: 'login', target_kind: 'account', target_id: 'u1', created_at: '2026-12-16T00:00:00Z', outcome: 'allowed' }).action, 'login')
    assert.equal(parseMailRecord({ id: 'm1', type: 'invite', status: 'queued', attempts: 0, created_at: '2026-12-16T00:00:00Z' }).status, 'queued')
  })
})
