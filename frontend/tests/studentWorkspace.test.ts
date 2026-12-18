import assert from 'node:assert/strict'
import { afterEach, describe, it } from 'node:test'
import { ApiError, clearCsrfToken, isExpiredSessionResponse } from '../src/api/client.ts'
import { canShowStudentEditor, canStartStudentTest, createSingleFlightLock, createStudentRun, createStudentSubmission, historyRestoreDelta, joinStudentTest, loadStudentDraft, loadStudentProblem, loadStudentResults, loadStudentRun, loadStudentSubmission, loadStudentSubmissionPage, loadStudentTestDetail, loadStudentTestList, newSubmissionIdempotencyKey, remainingSecondsFromServerClock, saveStudentDraft, startStudentTest, studentApiErrorMessage, studentRemoteErrorMessage, STUDENT_DRAFT_DEBOUNCE_MS, validateStudentJoin } from '../src/api/studentWorkspace.ts'

const originalFetch = globalThis.fetch
const testSummary = { id: 'test-1', title: 'Algorithms', opensAt: '2026-12-16T09:00:00Z', closesAt: '2026-12-16T11:00:00Z', durationSeconds: 3600, joinRequired: true, passwordRequired: true }
const testDetail = { id: 'test-1', title: 'Algorithms', serverNow: '2026-12-16T09:10:00Z', startedAt: '2026-12-16T09:05:00Z', deadline: '2026-12-16T10:05:00Z', status: 'active', aiNotice: 'Submitted code may be assessed by AI.', allowedLanguages: ['Python'], problems: [{ id: 'problem-1', cap: 3 }] }

afterEach(() => {
  globalThis.fetch = originalFetch
  clearCsrfToken()
})

function csrfBootstrap(requests: Array<{ path: string; method: string; headers: Headers; credentials?: RequestCredentials }>, reply: (path: string, method: string, init?: RequestInit) => Response | Promise<Response>) {
  globalThis.fetch = (async (input, init) => {
    const path = String(input)
    const method = init?.method ?? 'GET'
    requests.push({ path, method, headers: new Headers(init?.headers), credentials: init?.credentials })
    if (path === '/api/v1/me') return new Response(JSON.stringify({ error: { code: 'SESSION_REQUIRED', message: 'Your session is not active.' } }), { headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': 'student-csrf-token' }, status: 401 })
    return reply(path, method, init)
  }) as typeof fetch
}

describe('Student workspace API integration', () => {
  it('loads an empty published-test list and paginated results from the authenticated list endpoint', async () => {
    const requests: Array<{ path: string; method: string; headers: Headers; credentials?: RequestCredentials }> = []
    csrfBootstrap(requests, (path) => {
      if (path.endsWith('cursor=next-cursor')) return new Response(JSON.stringify({ items: [testSummary], nextCursor: null }), { headers: { 'Content-Type': 'application/json' } })
      return new Response(JSON.stringify({ items: [], nextCursor: 'next-cursor' }), { headers: { 'Content-Type': 'application/json' } })
    })
    const first = await loadStudentTestList()
    const second = await loadStudentTestList(first.nextCursor ?? '')
    assert.deepEqual(first, { items: [], nextCursor: 'next-cursor' })
    assert.deepEqual(second.items, [testSummary])
    assert.ok(requests.some((request) => request.path === '/api/v1/tests?limit=25'))
    assert.ok(requests.some((request) => request.path === '/api/v1/tests?limit=25&cursor=next-cursor'))
    assert.ok(requests.every((request) => request.credentials === 'include'))
  })

  it('reports list authorization, unavailable-service and malformed-request failures without fabricating results', async () => {
    globalThis.fetch = (async () => new Response(JSON.stringify({ error: { code: 'FORBIDDEN', message: 'Request could not be completed.' } }), { headers: { 'Content-Type': 'application/json' }, status: 403 })) as typeof fetch
    await assert.rejects(loadStudentTestList(), (error: unknown) => error instanceof ApiError && error.status === 403)
    assert.match(studentApiErrorMessage(new ApiError('Request could not be completed.', 403, 'FORBIDDEN')), /authorized Student account/i)
    assert.match(studentApiErrorMessage(new ApiError('The CodeVerdict service could not be reached.', 0, 'NETWORK_UNAVAILABLE')), /service is unavailable/i)
  })

  it('validates join inputs, sends the code and optional password, and confirms membership only from the API response', async () => {
    assert.match(validateStudentJoin('', '' ) ?? '', /access code/i)
    assert.match(validateStudentJoin('   ', '') ?? '', /access code/i)
    assert.match(validateStudentJoin('x'.repeat(65), '') ?? '', /64 characters/i)
    assert.match(validateStudentJoin('valid-code', 'x'.repeat(129)) ?? '', /128 characters/i)
    assert.match(validateStudentJoin('valid-code', '   ') ?? '', /non-whitespace/i)
    assert.equal(validateStudentJoin('  valid-code  ', ''), null)

    const requests: Array<{ path: string; method: string; headers: Headers; credentials?: RequestCredentials }> = []
    csrfBootstrap(requests, (path, method, init) => {
      assert.equal(path, '/api/v1/tests/join')
      assert.equal(method, 'POST')
      assert.deepEqual(JSON.parse(String(init?.body)), { accessCode: 'code-exact' })
      return new Response(JSON.stringify({ testId: 'test-1', membership: true }), { headers: { 'Content-Type': 'application/json' } })
    })
    assert.deepEqual(await joinStudentTest('  code-exact  ', ''), { testId: 'test-1', membership: true })
    const joinRequest = requests.find((request) => request.path.endsWith('/tests/join'))!
    assert.equal(joinRequest.headers.get('X-CSRF-Token'), 'student-csrf-token')
    assert.equal(joinRequest.credentials, 'include')
  })

  it('makes zero API calls when the access code is empty after trimming', async () => {
    let apiCalls = 0
    globalThis.fetch = (async () => { apiCalls += 1; return new Response(null, { status: 204 }) }) as typeof fetch

    await assert.rejects(joinStudentTest('', ''), (error: unknown) => error instanceof ApiError && error.message === 'Enter an access code.')
    await assert.rejects(joinStudentTest('   ', ''), (error: unknown) => error instanceof ApiError && error.message === 'Enter an access code.')
    assert.equal(apiCalls, 0)
  })

  it('handles denied joins without claiming success and prevents duplicate in-flight operations', async () => {
    const requests: Array<{ path: string; method: string; headers: Headers; credentials?: RequestCredentials }> = []
    csrfBootstrap(requests, () => new Response(JSON.stringify({ error: { code: 'JOIN_DENIED', message: 'Request could not be completed.' } }), { headers: { 'Content-Type': 'application/json' }, status: 403 }))
    await assert.rejects(joinStudentTest('wrong-code', 'wrong-password'), (error: unknown) => error instanceof ApiError && error.code === 'JOIN_DENIED')
    assert.match(studentApiErrorMessage(new ApiError('Request could not be completed.', 403, 'JOIN_DENIED')), /incorrect, expired, or unavailable/i)

    const lock = createSingleFlightLock()
    assert.equal(lock.acquire(), true)
    assert.equal(lock.acquire(), false)
    lock.release()
    assert.equal(lock.acquire(), true)
    lock.release()
  })

  it('loads test detail and starts/resumes using server-provided timestamps', async () => {
    const requests: Array<{ path: string; method: string; headers: Headers; credentials?: RequestCredentials }> = []
    csrfBootstrap(requests, (path, method) => {
      if (path.endsWith('/start')) {
        assert.equal(method, 'POST')
        return new Response(JSON.stringify({ serverNow: testDetail.serverNow, startedAt: testDetail.startedAt, deadline: testDetail.deadline }), { headers: { 'Content-Type': 'application/json' } })
      }
      return new Response(JSON.stringify(testDetail), { headers: { 'Content-Type': 'application/json' } })
    })
    assert.deepEqual(await loadStudentTestDetail('test-1'), testDetail)
    assert.deepEqual(await startStudentTest('test-1'), { serverNow: testDetail.serverNow, startedAt: testDetail.startedAt, deadline: testDetail.deadline })
    assert.equal(remainingSecondsFromServerClock(testDetail.deadline, testDetail.serverNow, 0), 3300)
    assert.equal(remainingSecondsFromServerClock(testDetail.deadline, testDetail.serverNow, 3_300_001), 0)
    assert.equal(remainingSecondsFromServerClock('invalid', testDetail.serverNow, 0), null)
    assert.ok(requests.some((request) => request.path === '/api/v1/tests/test-1'))
    assert.ok(requests.some((request) => request.path === '/api/v1/tests/test-1/start'))
  })

  it('allows Start only after test details load or the server requires an initial start, and gates the editor on both authorized resources', () => {
    assert.equal(canStartStudentTest('loaded'), true)
    assert.equal(canStartStudentTest('loaded', undefined, 1), true)
    assert.equal(canStartStudentTest('loaded', undefined, 0), false)
    assert.equal(canStartStudentTest('error', 'START_REQUIRED'), true)
    assert.equal(canStartStudentTest('loading'), false)
    assert.equal(canStartStudentTest('unavailable'), false)
    assert.equal(canStartStudentTest('error', 'FORBIDDEN'), false)
    assert.equal(canStartStudentTest('error', 'NOT_FOUND'), false)
    assert.equal(canStartStudentTest('error', 'EXPIRED'), false)

    assert.equal(canShowStudentEditor('loaded', 'loaded'), true)
    assert.equal(canShowStudentEditor('error', 'loaded'), false)
    assert.equal(canShowStudentEditor('unavailable', 'loaded'), false)
    assert.equal(canShowStudentEditor('loaded', 'error'), false)
    assert.equal(canShowStudentEditor('loaded', 'loading'), false)
    assert.equal(historyRestoreDelta(4, 3), 1)
    assert.equal(historyRestoreDelta(3, 4), -1)
    assert.equal(historyRestoreDelta(Number.NaN, 4), null)
    assert.match(studentRemoteErrorMessage({ status: 'error', code: 'START_REQUIRED' }), /Start or resume this test/i)
    assert.match(studentRemoteErrorMessage({ status: 'error', httpStatus: 401 }), /authorized Student account/i)
    assert.equal(isExpiredSessionResponse(new ApiError('Session expired.', 401, 'SESSION_REQUIRED')), true)
    assert.equal(isExpiredSessionResponse(new ApiError('Forbidden.', 403, 'FORBIDDEN')), false)
  })

  it('loads only public problem data and retrieves/saves revisioned drafts through their test-scoped endpoints', async () => {
    assert.equal(STUDENT_DRAFT_DEBOUNCE_MS, 2000)
    const requests: Array<{ path: string; method: string; headers: Headers; credentials?: RequestCredentials }> = []
    csrfBootstrap(requests, (path, method, init) => {
      if (path.includes('/problems/')) return new Response(JSON.stringify({
        title: 'Pair sum', statementMarkdown: '**Add** two values.', inputFormat: 'Two integers', outputFormat: 'Their sum', constraints: '1 ≤ n ≤ 10', timeMs: 1000, memoryMiB: 64, marks: 5,
        starters: { Python: 'print(0)' }, examples: [{ input: '1 2', expected: '3' }], hiddenCases: [{ input: 'secret', expected: 'hidden' }], reference: 'private',
      }), { headers: { 'Content-Type': 'application/json' } })
      if (method === 'GET') return new Response(JSON.stringify({ source: null, revision: 0, savedAt: null }), { headers: { 'Content-Type': 'application/json' } })
      assert.deepEqual(JSON.parse(String(init?.body)), { revision: 0, source: 'print(3)' })
      return new Response(JSON.stringify({ revision: 1, savedAt: '2026-12-16T09:11:00Z' }), { headers: { 'Content-Type': 'application/json' } })
    })
    const problem = await loadStudentProblem('test-1', 'problem-1')
    assert.deepEqual(problem.examples, [{ input: '1 2', expected: '3' }])
    assert.equal('hiddenCases' in problem, false)
    assert.equal('reference' in problem, false)
    assert.deepEqual(await loadStudentDraft('test-1', 'problem-1', 'Python'), { source: null, revision: 0, savedAt: null })
    assert.deepEqual(await saveStudentDraft('test-1', 'problem-1', 'Python', { revision: 0, source: 'print(3)' }), { revision: 1, savedAt: '2026-12-16T09:11:00Z' })
    assert.ok(requests.some((request) => request.path === '/api/v1/tests/test-1/problems/problem-1'))
    assert.ok(requests.some((request) => request.path === '/api/v1/tests/test-1/drafts/problem-1/Python' && request.method === 'GET'))
    assert.ok(requests.some((request) => request.path === '/api/v1/tests/test-1/drafts/problem-1/Python' && request.method === 'PUT' && request.headers.get('X-CSRF-Token') === 'student-csrf-token'))
  })

  it('surfaces server-enforced draft expiry and stale-revision conflicts', () => {
    assert.match(studentApiErrorMessage(new ApiError('Request could not be completed.', 409, 'EXPIRED')), /session has expired/i)
    assert.match(studentApiErrorMessage(new ApiError('Request could not be completed.', 409, 'STALE')), /changed on the server/i)
    assert.match(studentApiErrorMessage(new ApiError('Request could not be completed.', 409, 'OUTSIDE_WINDOW')), /outside its available time window/i)
  })

  it('loads paginated own submissions and individual submission detail', async () => {
    const requests: Array<{ path: string; method: string; headers: Headers; credentials?: RequestCredentials }> = []
    const submission = { id: 'submission-1', problemId: 'problem-1', submittedAt: '2026-12-16T09:12:00Z', language: 'Python', status: 'queued', verdict: null }
    csrfBootstrap(requests, (path) => new Response(JSON.stringify(path.includes('/submissions?') ? { items: [submission], nextCursor: 'cursor-next' } : submission), { headers: { 'Content-Type': 'application/json' } }))
    assert.deepEqual(await loadStudentSubmissionPage('test-1', 'cursor-start'), { items: [submission], nextCursor: 'cursor-next' })
    assert.deepEqual(await loadStudentSubmission('submission-1'), submission)
    assert.ok(requests.some((request) => request.path === '/api/v1/tests/test-1/submissions?limit=25&cursor=cursor-start'))
    assert.ok(requests.some((request) => request.path === '/api/v1/submissions/submission-1'))
  })

  it('sends Run and Submit requests with CSRF, credentials and idempotency, and parses only the safe execution summary', async () => {
    const requests: Array<{ path: string; method: string; headers: Headers; credentials?: RequestCredentials; body?: string }> = []
    csrfBootstrap(requests, (path, method, init) => {
      const request = requests.at(-1)!
      request.body = String(init?.body ?? '')
      if (method === 'POST' && path === '/api/v1/runs') return new Response(JSON.stringify({ id: 'run-1' }), { headers: { 'Content-Type': 'application/json' } })
      if (method === 'POST' && path === '/api/v1/submissions') return new Response(JSON.stringify({ id: 'submission-2' }), { headers: { 'Content-Type': 'application/json' } })
      return new Response(JSON.stringify({ id: 'run-1', status: 'finished', verdict: 'Accepted', cases: [{ input: '1 2', expected: '3', actual: '3', verdict: 'Accepted', timeMs: 8, memoryKiB: 512 }], hiddenCases: [{ input: 'private', expected: 'secret' }] }), { headers: { 'Content-Type': 'application/json' } })
    })
    assert.deepEqual(await createStudentRun({ testId: 'test-1', problemId: 'problem-1', language: 'Python', source: 'print(3)', customInput: '1 2' }), { id: 'run-1' })
    assert.deepEqual(await createStudentSubmission({ testId: 'test-1', problemId: 'problem-1', language: 'Python', source: 'print(3)' }, 'request-key-1'), { id: 'submission-2' })
    const run = await loadStudentRun('run-1')
    assert.deepEqual(run, { id: 'run-1', status: 'finished', verdict: 'Accepted', cases: [{ input: '1 2', expected: '3', actual: '3', verdict: 'Accepted', timeMs: 8, memoryKiB: 512 }] })
    const submitRequest = requests.find((request) => request.path === '/api/v1/submissions')!
    assert.equal(submitRequest.headers.get('X-CSRF-Token'), 'student-csrf-token')
    assert.equal(submitRequest.headers.get('Idempotency-Key'), 'request-key-1')
    assert.equal(submitRequest.credentials, 'include')
    assert.equal(JSON.parse(submitRequest.body ?? '').source, 'print(3)')
    assert.match(newSubmissionIdempotencyKey(), /^[0-9a-f-]{36}$/i)
  })

  it('shows released results only and reports unreleased or pending results clearly', async () => {
    const requests: Array<{ path: string; method: string; headers: Headers; credentials?: RequestCredentials }> = []
    csrfBootstrap(requests, () => new Response(JSON.stringify({ total: 5, problems: [{ problemId: 'problem-1', maximum: 5, score: 5, feedback: 'Good work.' }] }), { headers: { 'Content-Type': 'application/json' } }))
    assert.deepEqual(await loadStudentResults('test-1'), { total: 5, problems: [{ problemId: 'problem-1', maximum: 5, score: 5, feedback: 'Good work.' }] })
    assert.ok(requests.some((request) => request.path === '/api/v1/tests/test-1/results'))

    globalThis.fetch = (async () => new Response(JSON.stringify({ error: { code: 'NOT_FOUND', message: 'Not found.' } }), { headers: { 'Content-Type': 'application/json' }, status: 404 })) as typeof fetch
    await assert.rejects(loadStudentResults('test-1'), (error: unknown) => error instanceof ApiError && error.code === 'RESULTS_UNAVAILABLE' && /not available yet|not been released/i.test(error.message))
  })
})
