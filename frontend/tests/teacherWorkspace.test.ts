import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'
import { clearCsrfToken, ApiError } from '../src/api/client.ts'
import { buildProblemPayload, loadTeacherPublishedProblems, saveTeacherTestDraft } from '../src/api/teacherAuthoring.ts'
import { parseTeacherProblemDetail } from '../src/api/teacherContracts.ts'
import { emptyProblemDetailsDraft } from '../src/pages/teacher/problemDetailsDraft.ts'
import { emptyProblemEvaluationDraft } from '../src/pages/teacher/problemConfiguration.ts'

const fetchOriginal = globalThis.fetch
afterEach(() => { globalThis.fetch = fetchOriginal; clearCsrfToken() })
const problem = {
  id: 'problem', owner: 'teacher', version: 4, status: 'draft', title: 'Sum', difficulty: 'easy', tags: ['math'],
  statementMarkdown: '**Sum**', inputFormat: 'Two integers', outputFormat: 'Sum', constraints: 'Bounded',
  timeMs: 1000, memoryMiB: 64, marks: 10, reference: null, countPublic: false,
  starters: { python: 'print(sum(map(int,input().split())))' }, markingNotes: 'Private notes',
  comparison: { mode: 'float', absTol: 0.001, relTol: 0 }, stopOnFailure: true, executionPercent: 80, aiPercent: 20,
}
function response(value: unknown, status = 200) { return Response.json(value, { status }) }

test('full problem configuration survives owner-authorized read and edit payload round trip', () => {
  const parsed = parseTeacherProblemDetail(problem)
  assert.deepEqual(parsed.starters, problem.starters)
  assert.deepEqual(parsed.comparison, problem.comparison)
  assert.equal(parsed.markingNotes, problem.markingNotes)
  assert.equal(parsed.stopOnFailure, true)
  assert.equal(parsed.aiPercent, 20)
  const built = buildProblemPayload({ ...emptyProblemDetailsDraft, ...parsed, difficulty: 'Easy', tagInput: '' }, {
    ...emptyProblemEvaluationDraft, timeMs: String(parsed.timeMs), memoryMiB: String(parsed.memoryMiB), marks: String(parsed.marks),
    markingNotes: parsed.markingNotes, comparison: 'float', absTol: '0.001', relTol: '0', countPublic: 'no', stopOnFailure: 'yes', executionPercent: '80', aiPercent: '20',
  }, { Python: parsed.starters.python, 'C++': '', JavaScript: '' }, { enabledLanguages: ['python'], maxTimeMs: 1000, maxMemoryMiB: 64, aiEnabled: true })
  assert.ok(built.value)
  assert.deepEqual(built.value.comparison, problem.comparison)
  assert.deepEqual(built.value.starters, problem.starters)
  assert.equal(built.value.stopOnFailure, true)
})

test('rejects malformed problem settings and inconsistent judge weights', () => {
  for (const patch of [{ starters: { python: 1 } }, { comparison: { mode: 'float', absTol: -1, relTol: 0 } }, { comparison: { mode: 'invalid' } }, { aiPercent: 30 }, { executionPercent: Infinity }, { stopOnFailure: 'yes' }]) {
    assert.throws(() => parseTeacherProblemDetail({ ...problem, ...patch }))
  }
})

test('float tolerance validation matches finite backend bounds and requires a nonzero tolerance', () => {
  const details = { ...emptyProblemDetailsDraft, ...problem, difficulty: 'Easy' as const, tagInput: '' }
  const base = { ...emptyProblemEvaluationDraft, timeMs: '1000', memoryMiB: '64', marks: '10', comparison: 'float' as const }
  const starters = { Python: 'pass', 'C++': 'int main(){}', JavaScript: 'void 0' }
  for (const [absTol, relTol] of [['0', '0'], ['-1', '0'], ['2', '0'], ['NaN', '0'], ['Infinity', '0']]) assert.ok(buildProblemPayload(details, { ...base, absTol, relTol }, starters).error)
  assert.ok(buildProblemPayload(details, { ...base, absTol: '0', relTol: '1' }, starters).value)
})

test('published problem loading follows every cursor and exposes only allowed metadata', async () => {
  const calls: string[] = []
  globalThis.fetch = async (input) => {
    calls.push(String(input))
    return response(calls.length === 1
      ? { items: [{ versionId: 'v1', problemId: 'p1', title: 'First', difficulty: 'easy', reference: 'excluded' }], nextCursor: 'v1' }
      : { items: [{ versionId: 'v2', problemId: 'p2', title: 'Second', difficulty: 'hard' }], nextCursor: null })
  }
  const rows = await loadTeacherPublishedProblems()
  assert.equal(rows.length, 2)
  assert.equal('reference' in rows[0], false)
  assert.match(calls[1], /cursor=v1/)
})

test('published problem list handles empty pages and rejects malformed entries', async () => {
  globalThis.fetch = async () => response({ items: [], nextCursor: null })
  assert.deepEqual(await loadTeacherPublishedProblems(), [])
  globalThis.fetch = async () => response({ items: [{ versionId: 'v' }], nextCursor: null })
  await assert.rejects(loadTeacherPublishedProblems(), (error: unknown) => error instanceof ApiError && error.code === 'INVALID_RESPONSE')
})

test('published problem loading rejects looping cursors instead of partial success', async () => {
  globalThis.fetch = async () => response({ items: [], nextCursor: 'same' })
  await assert.rejects(loadTeacherPublishedProblems(), /cursor/)
})

test('published problem API errors and abort signals propagate', async () => {
  globalThis.fetch = async () => response({ error: { code: 'FORBIDDEN', message: 'Denied' } }, 403)
  await assert.rejects(loadTeacherPublishedProblems(), (error: unknown) => error instanceof ApiError && error.status === 403)
  const controller = new AbortController()
  globalThis.fetch = async (_input, init) => { assert.equal(init?.signal, controller.signal); throw new DOMException('Aborted', 'AbortError') }
  controller.abort()
  await assert.rejects(loadTeacherPublishedProblems(controller.signal), { name: 'AbortError' })
})

test('test draft create and edit use authenticated endpoints and exact optimistic version', async () => {
  const calls: { path: string; method?: string; body: unknown }[] = []
  globalThis.fetch = async (input, init) => {
    if (String(input) === '/api/v1/me') return new Response(null, { status: 401, headers: { 'X-CSRF-Token': 'synthetic' } })
    assert.equal(init?.credentials, 'include')
    assert.equal(new Headers(init?.headers).get('X-CSRF-Token'), 'synthetic')
    calls.push({ path: String(input), method: init?.method, body: JSON.parse(String(init?.body)) })
    return response({ id: 'exam', version: calls.length })
  }
  await saveTeacherTestDraft({ title: 'Draft', problemVersionIds: [] })
  await saveTeacherTestDraft({ title: 'Revised', wrongPenalty: null }, { id: 'exam', version: 1 })
  assert.deepEqual(calls, [
    { path: '/api/v1/teacher/tests', method: 'POST', body: { title: 'Draft', problemVersionIds: [] } },
    { path: '/api/v1/teacher/tests/exam', method: 'PATCH', body: { title: 'Revised', wrongPenalty: null, version: 1 } },
  ])
})

test('test saving rejects malformed receipts and preserves stale/frozen errors', async () => {
  let result: unknown = { id: 'other', version: 2 }, status = 200
  globalThis.fetch = async (input) => String(input) === '/api/v1/me'
    ? new Response(null, { status: 401, headers: { 'X-CSRF-Token': 'synthetic' } }) : response(result, status)
  await assert.rejects(saveTeacherTestDraft({}, { id: 'exam', version: 1 }), /receipt/)
  result = { id: 'exam', version: -1 }
  await assert.rejects(saveTeacherTestDraft({}), /version/)
  for (const code of ['STALE', 'FROZEN']) {
    result = { error: { code, message: code } }; status = 409
    await assert.rejects(saveTeacherTestDraft({}), (error: unknown) => error instanceof ApiError && error.code === code)
  }
})
