import assert from 'node:assert/strict'
import test from 'node:test'
import { createSingleFlightCsvDownload, downloadTeacherResultsCsv, isTeacherProblemRejudgeComplete, parseTeacherAnalytics, parseTeacherCasePage, parseTeacherDraft, parseTeacherProblemRejudgeProgress, parseTeacherStandings, parseTeacherSubmission, parseTeacherSubmissionDetail, pollTeacherProblemRejudgeProgress, requestTeacherProblemRejudge, teacherProblemRejudgeErrorMessage, teacherResultsCsvErrorMessage } from '../src/api/teacherReview.ts'
import { ApiError, clearCsrfToken } from '../src/api/client.ts'

test('teacher review listing parses API fields and ignores absent flag/identity fields', () => {
  const row = parseTeacherSubmission({ id: 's1', student: 'student-id', bank: 'problem-id', score: 7, submitted_at: '2026-12-16T10:00:00Z', job: { state: 'succeeded', verdict: 'Accepted' }, grades: [{ revision: 2, score: 8 }] })
  assert.deepEqual(row, { id: 's1', student: 'student-id', problemId: 'problem-id', score: 7, submittedAt: '2026-12-16T10:00:00Z', status: 'succeeded', verdict: 'Accepted', gradeScore: 8, gradeRevision: 2 })
})

test('teacher detail allowlists AI assessment fields and excludes private evaluation data', () => {
  const detail = parseTeacherSubmissionDetail({ id: 's1', student: 'student-id', bank: 'problem-id', source: 'print(1)', publishedVersionId: 'version-123', score: null, submitted_at: '2026-12-16T10:00:00Z', choice: { language: { code: 'Python' } }, job: { state: 'succeeded', verdict: 'Accepted', hiddenFailures: [{ input: 'private' }] }, grades: [], rejudge: { id: 'r1', state: 'succeeded', verdict: 'Accepted' }, ai: { state: 'assessed', mock: true, model: 'mock-pairs-v1', result: { assessment: 'likely correct', score: 92, confidence: 0.8, reasoning: 'Readable solution.', issues: [], time: 'O(n)', space: 'O(1)', quality: 'Clear', secret: 'omit' }, review: false, raw: 'omit' }, cases: [{ expected: 'private' }] })
  assert.equal(detail.source, 'print(1)')
  assert.equal(detail.publishedVersionId, 'version-123')
  assert.equal(detail.gradeRevision, 0)
  assert.deepEqual(detail.ai, { state: 'assessed', mock: true, model: 'mock-pairs-v1', assessment: 'likely correct', score: 92, confidence: 0.8, reasoning: 'Readable solution.', quality: 'Clear', time: 'O(n)', space: 'O(1)', issues: [], review: false })
  assert.deepEqual(detail.rejudge, { id: 'r1', state: 'succeeded', verdict: 'Accepted' })
  assert.equal('cases' in detail, false)
})

test('teacher operations parsers preserve safe drafts, server ranks and analytics', () => {
  assert.equal(parseTeacherDraft({ studentId: 's1', problemId: 'p1', language: 'Python', source: 'print(1)', savedAt: '2026-12-20T10:00:00Z' }).language, 'Python')
  assert.deepEqual(parseTeacherStandings({ enabled: true, releasedAt: '2026-12-20T11:00:00Z', items: [{ rank: 1, studentId: 's1', total: 10 }], nextCursor: null }).items[0], { rank: 1, studentId: 's1', total: 10 })
  assert.deepEqual(parseTeacherAnalytics({ items: [{ problemId: 'p1', acceptanceRate: 0.5, averageScore: 6, scoreDistribution: [{ score: 10, count: 1 }], verdictCounts: [{ verdict: 'Accepted', count: 1 }] }] })[0].verdictCounts[0], { verdict: 'Accepted', count: 1 })
  assert.throws(() => parseTeacherStandings({ enabled: true, releasedAt: null, items: [{ rank: 0, studentId: 's1', total: 1 }], nextCursor: null }))
})

test('teacher case parser preserves staff case data and version without accepting malformed records', () => {
  assert.deepEqual(parseTeacherCasePage({ version: 4, items: [{ id: 'c1', visibility: 'hidden', input: 'private input', expected: 'private output', weight: 1, edge: true, maxSize: false }] }), {
    nextCursor: null, version: 4, items: [{ id: 'c1', visibility: 'hidden', input: 'private input', expected: 'private output', weight: 1, edge: true, maxSize: false }],
  })
  assert.throws(() => parseTeacherCasePage({ version: 4, items: [{ id: 'c1', visibility: 'hidden' }] }))
})

test('Teacher results CSV download uses authenticated API and server filename', async () => {
  const originalFetch = globalThis.fetch
  let requestUrl = ''
  let requestInit: RequestInit | undefined
  globalThis.fetch = async (input, init) => {
    requestUrl = String(input)
    requestInit = init
    return new Response('student_id,score\nstudent-1,10\n', { status: 200, headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': "attachment; filename*=UTF-8''results%20export.csv" } })
  }
  try {
    const result = await downloadTeacherResultsCsv('test/123')
    assert.equal(requestUrl, '/api/v1/teacher/tests/test%2F123/results.csv')
    assert.equal(requestInit?.credentials, 'include')
    assert.equal(new Headers(requestInit?.headers).get('Accept'), 'text/csv')
    assert.equal(requestInit?.cache, 'no-store')
    assert.equal(result.filename, 'results export.csv')
    assert.equal(await result.blob.text(), 'student_id,score\nstudent-1,10\n')
  } finally { globalThis.fetch = originalFetch }
})

test('Teacher results CSV uses a safe fallback filename when server filename is absent or unsafe', async () => {
  const originalFetch = globalThis.fetch
  globalThis.fetch = async () => new Response('csv', { status: 200, headers: { 'Content-Type': 'text/csv' } })
  try {
    assert.equal((await downloadTeacherResultsCsv('test:123')).filename, 'results-test_123.csv')
    globalThis.fetch = async () => new Response('csv', { status: 200, headers: { 'Content-Type': 'text/csv', 'Content-Disposition': 'attachment; filename="../../private.csv"' } })
    assert.equal((await downloadTeacherResultsCsv('safe')).filename, 'private.csv')
  } finally { globalThis.fetch = originalFetch }
})

test('Teacher results CSV maps authentication, ownership, closure and grading errors safely', async () => {
  const cases = [
    [401, undefined, 'Your Teacher session has expired. Sign in again to export results.'],
    [403, undefined, 'Only an authorized Teacher can export this test’s results.'],
    [404, undefined, 'This test was not found or is not available to your account.'],
    [409, 'NOT_CLOSED', 'Results can be exported after the test has closed.'],
    [409, 'GRADING_PENDING', 'Grading is still in progress. Refresh this page and try again later.'],
  ] as const
  const originalFetch = globalThis.fetch
  try {
    for (const [status, code, expected] of cases) {
      globalThis.fetch = async () => new Response(JSON.stringify({ error: { code, message: 'private backend detail' } }), { status, headers: { 'Content-Type': 'application/json' } })
      await assert.rejects(downloadTeacherResultsCsv('t1'), (error: unknown) => {
        assert.ok(error instanceof ApiError)
        assert.equal(teacherResultsCsvErrorMessage(error), expected)
        return true
      })
    }
    assert.equal(teacherResultsCsvErrorMessage(new ApiError('raw backend message', 409, 'OTHER')), 'The test is not ready for export. Refresh this page and try again.')
  } finally { globalThis.fetch = originalFetch }
})

test('Teacher results CSV single-flight helper prevents duplicate requests until completion', async () => {
  let resolveDownload!: (value: { blob: Blob; filename: string }) => void
  let calls = 0
  const run = createSingleFlightCsvDownload(() => {
    calls += 1
    return calls === 1 ? new Promise((resolve) => { resolveDownload = resolve }) : Promise.resolve({ blob: new Blob(['csv']), filename: 'results-t1.csv' })
  })
  const first = run('t1')
  const duplicate = await run('t1')
  assert.equal(duplicate, null)
  assert.equal(calls, 1)
  resolveDownload({ blob: new Blob(['csv']), filename: 'results-t1.csv' })
  assert.equal((await first)?.filename, 'results-t1.csv')
  assert.equal((await run('t1'))?.filename, 'results-t1.csv')
  assert.equal(calls, 2)
})

test('whole-problem rejudge posts the verified version and trimmed reason with CSRF', async () => {
  const originalFetch = globalThis.fetch
  clearCsrfToken()
  const calls: { url: string; init?: RequestInit }[] = []
  globalThis.fetch = async (input, init) => {
    const url = String(input)
    calls.push({ url, init })
    if (url === '/api/v1/me') return new Response(null, { status: 401, headers: { 'X-CSRF-Token': 'batch-csrf' } })
    return new Response(JSON.stringify({ testId: 'test-1', problemId: 'problem-1', targetVersion: 'published-version-1', queued: 4 }), { status: 202, headers: { 'Content-Type': 'application/json' } })
  }
  try {
    assert.deepEqual(await requestTeacherProblemRejudge('test-1', 'problem-1', 'published-version-1', '  Corrected reference  '), {
      testId: 'test-1', problemId: 'problem-1', targetVersion: 'published-version-1', queued: 4,
    })
    const mutation = calls.find((call) => call.url.endsWith('/rejudge'))
    assert.equal(mutation?.url, '/api/v1/teacher/tests/test-1/problems/problem-1/rejudge')
    assert.deepEqual(JSON.parse(String(mutation?.init?.body)), { targetVersion: 'published-version-1', reason: 'Corrected reference' })
    assert.equal(new Headers(mutation?.init?.headers).get('X-CSRF-Token'), 'batch-csrf')
  } finally { globalThis.fetch = originalFetch; clearCsrfToken() }
})

test('whole-problem rejudge rejects empty and over-limit reasons without making requests', async () => {
  const originalFetch = globalThis.fetch
  let calls = 0
  globalThis.fetch = async () => { calls += 1; return new Response(null) }
  try {
    await assert.rejects(requestTeacherProblemRejudge('test-1', 'problem-1', 'version-1', '  '), (error: unknown) => error instanceof ApiError && error.code === 'VALIDATION')
    await assert.rejects(requestTeacherProblemRejudge('test-1', 'problem-1', 'version-1', 'r'.repeat(501)), (error: unknown) => error instanceof ApiError && error.code === 'VALIDATION')
    assert.equal(calls, 0)
  } finally { globalThis.fetch = originalFetch }
})

test('whole-problem rejudge progress parser validates all counts and requested scope', () => {
  const expected = { testId: 'test-1', problemId: 'problem-1', targetVersion: 'version-1' }
  const progress = parseTeacherProblemRejudgeProgress({ ...expected, counts: { pending: 1, leased: 2, retry: 3, succeeded: 4, exhausted: 5 } }, expected)
  assert.deepEqual(progress.counts, { pending: 1, leased: 2, retry: 3, succeeded: 4, exhausted: 5 })
  assert.equal(isTeacherProblemRejudgeComplete(progress.counts), false)
  assert.equal(isTeacherProblemRejudgeComplete({ pending: 0, leased: 0, retry: 0, succeeded: 4, exhausted: 2 }), true)
  assert.throws(() => parseTeacherProblemRejudgeProgress({ ...expected, counts: { pending: -1, leased: 0, retry: 0, succeeded: 0, exhausted: 0 } }, expected), (error: unknown) => error instanceof ApiError && error.code === 'INVALID_RESPONSE')
  assert.throws(() => parseTeacherProblemRejudgeProgress({ ...expected, testId: 'other-test', counts: { pending: 0, leased: 0, retry: 0, succeeded: 0, exhausted: 0 } }, expected), (error: unknown) => error instanceof ApiError && error.code === 'INVALID_RESPONSE')
})

test('whole-problem rejudge polling stops after all jobs are terminal', async () => {
  const originalFetch = globalThis.fetch
  const calls: string[] = []
  const replies = [
    { testId: 'test-1', problemId: 'problem-1', targetVersion: 'version-1', counts: { pending: 0, leased: 0, retry: 0, succeeded: 0, exhausted: 0 } },
    { testId: 'test-1', problemId: 'problem-1', targetVersion: 'version-1', counts: { pending: 2, leased: 0, retry: 0, succeeded: 0, exhausted: 0 } },
    { testId: 'test-1', problemId: 'problem-1', targetVersion: 'version-1', counts: { pending: 0, leased: 0, retry: 0, succeeded: 1, exhausted: 1 } },
  ]
  globalThis.fetch = async (input) => {
    calls.push(String(input))
    const reply = replies.shift()
    if (!reply) throw new Error('Unexpected extra progress poll')
    return new Response(JSON.stringify(reply), { headers: { 'Content-Type': 'application/json' } })
  }
  const controller = new AbortController()
  const observed: number[] = []
  try {
    const result = await pollTeacherProblemRejudgeProgress({ testId: 'test-1', problemId: 'problem-1', targetVersion: 'version-1' }, (progress) => observed.push(progress.counts.pending), { signal: controller.signal, intervalMs: 0, minimumJobCount: 2 })
    assert.equal(result.counts.succeeded, 1)
    assert.deepEqual(observed, [0, 2, 0])
    assert.equal(calls.length, 3)
    assert.ok(calls.every((url) => url === '/api/v1/teacher/tests/test-1/problems/problem-1/rejudge?targetVersion=version-1'))
  } finally { controller.abort(); globalThis.fetch = originalFetch }
})

test('whole-problem rejudge polling aborts its delay when the page leaves', async () => {
  const originalFetch = globalThis.fetch
  let calls = 0
  let observedProgress!: () => void
  const firstPoll = new Promise<void>((resolve) => { observedProgress = resolve })
  globalThis.fetch = async () => {
    calls += 1
    return new Response(JSON.stringify({ testId: 'test-1', problemId: 'problem-1', targetVersion: 'version-1', counts: { pending: 1, leased: 0, retry: 0, succeeded: 0, exhausted: 0 } }), { headers: { 'Content-Type': 'application/json' } })
  }
  const controller = new AbortController()
  try {
    const polling = pollTeacherProblemRejudgeProgress({ testId: 'test-1', problemId: 'problem-1', targetVersion: 'version-1' }, () => observedProgress(), { signal: controller.signal, intervalMs: 60_000 })
    await firstPoll
    controller.abort()
    await assert.rejects(polling, (error: unknown) => error instanceof DOMException && error.name === 'AbortError')
    assert.equal(calls, 1)
  } finally { controller.abort(); globalThis.fetch = originalFetch }
})

test('whole-problem rejudge maps not-found, conflict and unavailable errors safely', () => {
  assert.match(teacherProblemRejudgeErrorMessage(new ApiError('private detail', 404)), /unavailable to your account/)
  assert.match(teacherProblemRejudgeErrorMessage(new ApiError('private detail', 409)), /state changed/)
  assert.match(teacherProblemRejudgeErrorMessage(new ApiError('private detail', 503)), /not started/)
})

test('whole-problem rejudge does not produce a receipt for 404, 409 or 503 responses', async () => {
  const originalFetch = globalThis.fetch
  try {
    for (const status of [404, 409, 503]) {
      clearCsrfToken()
      globalThis.fetch = async (input) => String(input) === '/api/v1/me'
        ? new Response(null, { status: 401, headers: { 'X-CSRF-Token': 'batch-csrf' } })
        : new Response(JSON.stringify({ error: { code: status === 503 ? 'EXECUTION_UNAVAILABLE' : 'NOT_FOUND', message: 'safe error' } }), { status, headers: { 'Content-Type': 'application/json' } })
      await assert.rejects(requestTeacherProblemRejudge('test-1', 'problem-1', 'version-1', 'Review reason'), (error: unknown) => {
        assert.ok(error instanceof ApiError)
        assert.equal(error.status, status)
        assert.ok(teacherProblemRejudgeErrorMessage(error))
        return true
      })
    }
  } finally { globalThis.fetch = originalFetch; clearCsrfToken() }
})
