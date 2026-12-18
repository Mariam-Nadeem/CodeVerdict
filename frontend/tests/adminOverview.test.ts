import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { classifyAdminOverviewFailure, parseAdminOverview, parseJudgingDiagnostics, parseServiceHealth } from '../src/api/adminOverview.ts'
import { ApiError } from '../src/api/client.ts'

describe('Admin Overview response contracts', () => {
  it('accepts the backend application health response without inferring dependency health', () => {
    assert.deepEqual(parseServiceHealth({ status: 'ok' }), { status: 'ok' })
    assert.throws(() => parseServiceHealth({ status: 'degraded' }), /unsupported health response/)
  })

  it('maps actual Admin dashboard aggregates and unavailable judging status', () => {
    assert.deepEqual(parseAdminOverview({
      accounts: [{ role: 'Teacher', state: 'active', _count: 2 }, { role: 'Student', state: 'active', _count: 4 }],
      mail: [{ state: 'sent', _count: 3 }],
      problems: 5,
      settings: {},
      judging: 'unavailable',
    }), {
      accountCount: 6,
      mailCount: 3,
      problemCount: 5,
      judgingStatus: 'unavailable',
    })
  })

  it('accepts the implemented judging response and does not infer null service checks', () => {
    assert.deepEqual(parseJudgingDiagnostics({ status: 'unavailable', queue: null, workers: null, runner: null }), {
      status: 'unavailable', queue: null, workers: null, runner: null,
    })
    assert.throws(() => parseJudgingDiagnostics({ status: 'unavailable', queue: 0, workers: null, runner: null }), /unsupported judging status response/)
  })

  it('rejects malformed or incomplete dashboard payloads', () => {
    assert.throws(() => parseAdminOverview({ accounts: [], mail: [], problems: -1, judging: 'unavailable' }), /unsupported summary response/)
    assert.throws(() => parseAdminOverview({ accounts: [{ _count: 'many' }], mail: [], problems: 0, judging: 'unavailable' }), /unsupported summary response/)
    assert.throws(() => parseAdminOverview({ accounts: [], mail: [], problems: 0, judging: 'available' }), /unsupported summary response/)
  })

  it('separates unavailable service responses from request or authorization errors', () => {
    assert.equal(classifyAdminOverviewFailure(new ApiError('offline', 0)), 'unavailable')
    assert.equal(classifyAdminOverviewFailure(new ApiError('temporarily unavailable', 503)), 'unavailable')
    assert.equal(classifyAdminOverviewFailure(new ApiError('forbidden', 403)), 'error')
    assert.equal(classifyAdminOverviewFailure(new ApiError('server error', 500)), 'error')
    assert.equal(classifyAdminOverviewFailure(new Error('invalid response')), 'error')
  })
})
