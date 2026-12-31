import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { parseAdminSubmission, parseAdminTest, parseAuditEntry, parseManagedAccount, parseManagedProblem, parseMailRecord, parsePaged, parsePlatformSettings } from '../src/api/adminContracts.ts'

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
    assert.equal(parseMailRecord({ id: 'm1', type: 'invite', status: 'queued', attempts: 0, time: '2026-12-16T00:00:00Z' }).createdAt, '2026-12-16T00:00:00Z')
    assert.equal(parseMailRecord({ id: 'm2', type: 'invite', status: 'sent', attempts: 1, created_at: '2026-12-16T00:00:00Z' }).status, 'sent')
  })

  it('parses Admin test and submission projections and rejects unknown lifecycle states', () => {
    assert.equal(parseAdminTest({ id: 't1', owner: 'u1', title: 'Exam', opensAt: '2026-12-20T09:00:00Z', closesAt: '2026-12-20T10:00:00Z', status: 'published' }).status, 'published')
    assert.deepEqual(parseAdminSubmission({ id: 's1', owner: 't1', testId: 't1', studentId: 's2', problemId: 'p1', submittedAt: '2026-12-20T09:30:00Z', score: null, state: 'succeeded', verdict: 'Accepted' }).verdict, 'Accepted')
    assert.throws(() => parseAdminTest({ id: 't1', owner: 'u1', title: 'Exam', opensAt: '', closesAt: '', status: 'active' }))
    assert.throws(() => parseAdminSubmission({ id: 's1', owner: 't1', testId: 't1', studentId: 's2', problemId: 'p1', submittedAt: '', score: '100', state: 'succeeded', verdict: null }))
  })
})
