import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { classifyAdminOverviewFailure, loadServiceHealth, parseAdminOverview, parseJudgingDiagnostics, parseServiceHealth } from '../src/api/adminOverview.ts'
import { ApiError } from '../src/api/client.ts'

describe('Admin Overview response contracts', () => {
  it('parses every documented overall health state and preserves component states', () => {
    assert.deepEqual(parseServiceHealth({ status: 'ok', database: 'up', queue: 'up', runner: 'up' }), { status: 'ok', database: 'up', queue: 'up', runner: 'up' })
    assert.deepEqual(parseServiceHealth({ status: 'ok', database: 'up', queue: 'disabled', runner: 'disabled' }), { status: 'ok', database: 'up', queue: 'disabled', runner: 'disabled' })
    assert.deepEqual(parseServiceHealth({ status: 'degraded', database: 'up', queue: 'down', runner: 'up' }), { status: 'degraded', database: 'up', queue: 'down', runner: 'up' })
    assert.deepEqual(parseServiceHealth({ status: 'unavailable', database: 'down', queue: 'down', runner: 'up' }), { status: 'unavailable', database: 'down', queue: 'down', runner: 'up' })
    assert.throws(() => parseServiceHealth({ status: 'disabled', database: 'up', queue: 'up', runner: 'up' }), /unsupported health response/)
    assert.throws(() => parseServiceHealth({ status: 'ok', database: 'up', queue: 'available', runner: 'up' }), /unsupported health response/)
    assert.throws(() => parseServiceHealth({ status: 'ok', database: 'up', queue: 'up' }), /unsupported health response/)
    assert.throws(() => parseServiceHealth({ status: 'ok', database: 'down', queue: 'up', runner: 'up' }), /contradictory health/)
    assert.throws(() => parseServiceHealth({ status: 'degraded', database: 'up', queue: 'up', runner: 'up' }), /contradictory health/)
    assert.throws(() => parseServiceHealth({ status: 'unavailable', database: 'up', queue: 'down', runner: 'up' }), /contradictory health/)
    assert.throws(() => parseServiceHealth({ status: 'degraded', database: 'up', queue: 'disabled', runner: 'down' }), /contradictory health components/)
  })

  it('preserves all documented judging states in the dashboard summary', () => {
    for (const judging of ['ok', 'degraded', 'disabled', 'unavailable'] as const) {
      assert.deepEqual(parseAdminOverview({
        accounts: [{ role: 'Teacher', state: 'active', _count: 2 }, { role: 'Student', state: 'active', _count: 4 }],
        mail: [{ state: 'sent', _count: 3 }], problems: 5, settings: {}, judging,
      }), { accountCount: 6, mailCount: 3, problemCount: 5, judgingStatus: judging })
    }
  })

  it('parses judging service details and unavailable null details without inference', () => {
    const healthy = {
      status: 'ok',
      queue: { status: 'up', queued: 0, running: 0, failed: 0, succeeded: 2, submissions: { queued: 0, running: 0, failed: 0, succeeded: 2 } },
      workers: { expected: 3, ready: 3 },
      runner: { status: 'up', checkedAt: '2026-12-19T10:00:00Z' },
    }
    assert.deepEqual(parseJudgingDiagnostics(healthy), healthy)
    const diagnostics = {
      status: 'degraded',
      queue: { status: 'up', queued: 2, running: 1, failed: 3, succeeded: 4, submissions: { queued: 5, running: 6, failed: 7, succeeded: 8 } },
      workers: { expected: 3, ready: 2 },
      runner: { status: 'down', checkedAt: '2026-12-19T10:00:00Z' },
    }
    assert.deepEqual(parseJudgingDiagnostics(diagnostics), diagnostics)
    assert.deepEqual(parseJudgingDiagnostics({ status: 'unavailable', queue: null, workers: null, runner: null }), {
      status: 'unavailable', queue: null, workers: null, runner: null,
    })
    assert.deepEqual(parseJudgingDiagnostics({ status: 'disabled', queue: { status: 'disabled', queued: 0, running: 0, failed: 0, succeeded: 0, submissions: { queued: 0, running: 0, failed: 0, succeeded: 0 } }, workers: null, runner: { status: 'disabled', checkedAt: null } }), {
      status: 'disabled', queue: { status: 'disabled', queued: 0, running: 0, failed: 0, succeeded: 0, submissions: { queued: 0, running: 0, failed: 0, succeeded: 0 } }, workers: null, runner: { status: 'disabled', checkedAt: null },
    })
    for (const status of ['ok', 'degraded', 'disabled'] as const) {
      assert.throws(() => parseJudgingDiagnostics({ status, queue: null, workers: null, runner: null }), /judging diagnostics/)
    }
    assert.throws(() => parseJudgingDiagnostics({ status: 'unavailable', queue: diagnostics.queue, workers: null, runner: null }), /Unavailable judging diagnostics/)
    assert.throws(() => parseJudgingDiagnostics({ status: 'ok', queue: { ...diagnostics.queue, status: 'down' }, workers: { expected: 3, ready: 3 }, runner: { status: 'up', checkedAt: null } }), /contradictory judging diagnostics/)
    assert.throws(() => parseJudgingDiagnostics({ status: 'degraded', queue: { ...diagnostics.queue, status: 'up' }, workers: { expected: 3, ready: 3 }, runner: { status: 'up', checkedAt: null } }), /contradictory judging diagnostics/)
    assert.throws(() => parseJudgingDiagnostics({ status: 'disabled', queue: diagnostics.queue, workers: null, runner: { status: 'disabled', checkedAt: null } }), /contradictory disabled/)
  })

  it('rejects malformed health, dashboard, and judging payloads', () => {
    assert.throws(() => parseAdminOverview({ accounts: [], mail: [], problems: -1, judging: 'unavailable' }), /unsupported summary response/)
    assert.throws(() => parseAdminOverview({ accounts: [{ _count: 'many' }], mail: [], problems: 0, judging: 'ok' }), /unsupported summary response/)
    assert.throws(() => parseAdminOverview({ accounts: [], mail: [], problems: 0, judging: 'available' }), /unsupported summary response/)
    assert.throws(() => parseJudgingDiagnostics({ status: 'unavailable', queue: 0, workers: null, runner: null }), /unsupported response/)
    assert.throws(() => parseJudgingDiagnostics({ status: 'ok', queue: { status: 'up', queued: -1, running: 0, failed: 0, succeeded: 0, submissions: { queued: 0, running: 0, failed: 0, succeeded: 0 } }, workers: null, runner: null }), /unsupported judging status response/)
    assert.throws(() => parseJudgingDiagnostics({ status: 'ok', queue: null, workers: { expected: 1, ready: 2 }, runner: null }), /unsupported judging status response/)
    const queue = { status: 'up', queued: 0, running: 0, failed: 0, succeeded: 0, submissions: { queued: 0, running: 0, failed: 0, succeeded: 0 } }
    const timestampFixture = { status: 'ok', queue, workers: { expected: 2, ready: 2 }, runner: { status: 'up', checkedAt: '2026-12-19T10:00:00Z' } }
    assert.equal(parseJudgingDiagnostics(timestampFixture).runner?.checkedAt, '2026-12-19T10:00:00Z')
    assert.equal(parseJudgingDiagnostics({ ...timestampFixture, runner: { status: 'up', checkedAt: null } }).runner?.checkedAt, null)
    for (const checkedAt of ['not-a-date', '2026-12-19', 'December 19, 2026', '2026-02-30T10:00:00Z']) {
      assert.throws(() => parseJudgingDiagnostics({ ...timestampFixture, runner: { status: 'up', checkedAt } }), /unsupported judging status response/)
    }
  })

  it('preserves valid health diagnostics returned with HTTP 503 without treating them as healthy', async () => {
    const originalFetch = globalThis.fetch
    globalThis.fetch = async (input, init) => {
      assert.equal(String(input), '/api/v1/health')
      assert.equal(init?.method, 'GET')
      assert.equal(init?.credentials, 'include')
      assert.equal(init?.cache, 'no-store')
      return new Response(JSON.stringify({ status: 'unavailable', database: 'down', queue: 'up', runner: 'down' }), {
        status: 503,
        headers: { 'Content-Type': 'application/json' },
      })
    }
    try {
      const snapshot = await loadServiceHealth('health', new AbortController().signal)
      assert.equal(snapshot.httpStatus, 503)
      assert.deepEqual(snapshot.health, { status: 'unavailable', database: 'down', queue: 'up', runner: 'down' })
    } finally { globalThis.fetch = originalFetch }
  })

  it('rejects HTTP and health-body status contradictions', async () => {
    const originalFetch = globalThis.fetch
    globalThis.fetch = async () => new Response(JSON.stringify({ status: 'ok', database: 'up', queue: 'up', runner: 'up' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' },
    })
    try {
      await assert.rejects(loadServiceHealth('health', new AbortController().signal), /contradictory health status/)
    } finally { globalThis.fetch = originalFetch }
  })

  it('separates unavailable service responses from request or authorization errors', () => {
    assert.equal(classifyAdminOverviewFailure(new ApiError('offline', 0)), 'unavailable')
    assert.equal(classifyAdminOverviewFailure(new ApiError('temporarily unavailable', 503)), 'unavailable')
    assert.equal(classifyAdminOverviewFailure(new ApiError('forbidden', 403)), 'error')
    assert.equal(classifyAdminOverviewFailure(new ApiError('server error', 500)), 'error')
    assert.equal(classifyAdminOverviewFailure(new Error('invalid response')), 'error')
  })
})
