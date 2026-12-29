import assert from 'node:assert/strict'
import { afterEach, describe, it } from 'node:test'
import { ApiError, clearCsrfToken } from '../src/api/client.ts'
import { assignTeacherStudents, buildProblemPayload, createTeacherProblem, decideTeacherAiInput, formatTeacherVerificationStatus, getTeacherAiInputs, loadTeacherProblemCoverage, loadTeacherReferenceVerification, parseTeacherAiInputJob, parseTeacherReferenceVerification, publishTeacherProblem, publishTeacherTest, releaseTeacherTestResults, requestTeacherAiInputs, requestTeacherRejudge, saveTeacherReference, verifyTeacherReference, type TeacherSettings } from '../src/api/teacherAuthoring.ts'
import { emptyProblemDetailsDraft } from '../src/pages/teacher/problemDetailsDraft.ts'
import { emptyProblemEvaluationDraft, emptyProblemStarterDraft } from '../src/pages/teacher/problemConfiguration.ts'
import { validateProblemWizardStep } from '../src/pages/teacher/problemWizardValidation.ts'

const originalFetch = globalThis.fetch
afterEach(() => { globalThis.fetch = originalFetch; clearCsrfToken() })

function setup(reply: (path: string, method: string, init?: RequestInit) => Response) {
  const calls: { path: string; method: string; headers: Headers; body?: string }[] = []
  globalThis.fetch = (async (input, init) => {
    const path = String(input), method = init?.method ?? 'GET'
    calls.push({ path, method, headers: new Headers(init?.headers), body: String(init?.body ?? '') })
    if (path === '/api/v1/me') return new Response(null, { status: 401, headers: { 'X-CSRF-Token': 'authoring-csrf' } })
    return reply(path, method, init)
  }) as typeof fetch
  return calls
}

function validProblemPayloadInputs() {
  return {
    details: { ...emptyProblemDetailsDraft, title: 'Pair sum', difficulty: 'Easy' as const, tags: ['math'], statementMarkdown: 'Add values.', inputFormat: 'Two integers', outputFormat: 'Their sum', constraints: 'Integers' },
    evaluation: { ...emptyProblemEvaluationDraft, timeMs: '1000', memoryMiB: '64', marks: '5', executionPercent: '80', aiPercent: '20' },
    starters: { ...emptyProblemStarterDraft, Python: 'print(0)', 'C++': 'int main() {}', JavaScript: 'console.log(0)' },
  }
}

const restrictiveTeacherSettings: TeacherSettings = {
  enabledLanguages: ['python', 'cpp'],
  maxTimeMs: 1000,
  maxMemoryMiB: 64,
  aiEnabled: true,
}

describe('Teacher authoring integrations', () => {
  it('distinguishes accepted, pending, and non-accepted verification outcomes', () => {
    assert.equal(formatTeacherVerificationStatus('succeeded', 'Accepted'), 'Verification succeeded · Accepted.')
    assert.equal(formatTeacherVerificationStatus('succeeded', 'Wrong Answer'), 'Verification completed with verdict Wrong Answer.')
    assert.equal(formatTeacherVerificationStatus('pending', null), 'Verification job is pending; the service has not returned a terminal verdict yet.')
  })

  it('parses persisted verification states and rejects stale or inconsistent records', () => {
    const expected = { referenceId: 'reference-1', version: 2 }
    assert.equal(parseTeacherReferenceVerification({ ...expected, id: null, state: 'notRequested', verdict: null }, expected).state, 'notRequested')
    assert.equal(parseTeacherReferenceVerification({ ...expected, id: 'job-1', state: 'leased', verdict: null }, expected).state, 'leased')
    assert.equal(parseTeacherReferenceVerification({ ...expected, id: 'job-1', state: 'succeeded', verdict: 'Accepted' }, expected).verdict, 'Accepted')
    assert.throws(() => parseTeacherReferenceVerification({ ...expected, id: null, state: 'notRequested', verdict: 'Accepted' }, expected))
    assert.throws(() => parseTeacherReferenceVerification({ referenceId: 'other', version: 2, id: 'job-1', state: 'succeeded', verdict: 'Wrong Answer' }, expected))
  })

  it('loads persisted verification through GET without enqueueing another POST', async () => {
    const calls = setup((path, method) => {
      if (path === '/api/v1/me') return new Response(null, { status: 401, headers: { 'X-CSRF-Token': 'authoring-csrf' } })
      assert.equal(method, 'GET')
      assert.equal(path, '/api/v1/problems/problem-1/references/reference-1/verification')
      return new Response(JSON.stringify({ referenceId: 'reference-1', version: 2, id: 'job-1', state: 'succeeded', verdict: 'Accepted' }), { headers: { 'Content-Type': 'application/json' }, status: 200 })
    })
    const result = await loadTeacherReferenceVerification('problem-1', 'reference-1', 2)
    assert.equal(result.state, 'succeeded')
    assert.equal(calls.filter((call) => call.method === 'POST').length, 0)
  })
  it('blocks invalid wizard steps and accepts valid platform-limited settings', () => {
    const inputs = validProblemPayloadInputs()
    const empty = { ...inputs, details: { ...emptyProblemDetailsDraft } }
    assert.equal(validateProblemWizardStep(0, empty.details, empty.evaluation, empty.starters, restrictiveTeacherSettings, false).title, 'Enter a problem title.')
    assert.equal(validateProblemWizardStep(1, inputs.details, { ...inputs.evaluation, timeMs: '1001' }, inputs.starters, restrictiveTeacherSettings, false).timeMs, 'The limit cannot exceed 1000 ms.')
    assert.deepEqual(validateProblemWizardStep(1, inputs.details, { ...inputs.evaluation, countPublic: 'yes', stopOnFailure: 'yes' }, inputs.starters, restrictiveTeacherSettings, false), {})
    assert.equal(validateProblemWizardStep(1, inputs.details, inputs.evaluation, inputs.starters, null, false).settings, 'Platform settings are unavailable. Reload the page before continuing.')
  })
  it('parses suggested-input jobs and rejects malformed states, decisions, and provider markers', () => {
    assert.deepEqual(parseTeacherAiInputJob({ version: 4, state: 'proposed', mock: true, inputs: [
      { id: 'proposal-1', decision: null, input: '2 3' },
      { id: 'proposal-2', decision: 'hidden', input: '0 0' },
    ] }), { version: 4, state: 'proposed', mock: true, inputs: [
      { id: 'proposal-1', decision: null, input: '2 3' },
      { id: 'proposal-2', decision: 'hidden', input: '0 0' },
    ] })
    assert.deepEqual(parseTeacherAiInputJob({ version: 4, state: 'pending', inputs: [] }).inputs, [])
    assert.throws(() => parseTeacherAiInputJob({ version: 4, state: 'complete', inputs: [] }))
    assert.throws(() => parseTeacherAiInputJob({ version: 4, state: 'proposed', inputs: [{ id: 'p1', decision: 'approve', input: 'x' }] }))
    assert.throws(() => parseTeacherAiInputJob({ version: 4, state: 'proposed', mock: false, inputs: [] }))
  })

  it('requests, polls and records AI input decisions through the documented routes', async () => {
    const calls = setup((path, method, init) => {
      if (method === 'POST' && path === '/api/v1/problems/problem-1/ai-inputs') {
        assert.deepEqual(JSON.parse(String(init?.body)), { version: 4 })
        return new Response(JSON.stringify({ id: 'job-1' }), { headers: { 'Content-Type': 'application/json' }, status: 202 })
      }
      if (method === 'GET' && path === '/api/v1/problems/problem-1/ai-inputs/job-1') {
        return new Response(JSON.stringify({ version: 4, state: 'proposed', inputs: [{ id: 'proposal-1', decision: null, input: '2 3' }] }), { headers: { 'Content-Type': 'application/json' } })
      }
      if (method === 'PATCH' && path === '/api/v1/problems/problem-1/ai-inputs/proposal-1') {
        assert.deepEqual(JSON.parse(String(init?.body)), { choice: 'public' })
        return new Response(JSON.stringify({ decision: 'public', referenceRequired: true }), { headers: { 'Content-Type': 'application/json' } })
      }
      throw new Error(`Unexpected request: ${method} ${path}`)
    })

    assert.deepEqual(await requestTeacherAiInputs('problem-1', 4), { id: 'job-1' })
    assert.equal((await getTeacherAiInputs('problem-1', 'job-1')).inputs[0].input, '2 3')
    assert.deepEqual(await decideTeacherAiInput('problem-1', 'proposal-1', 'public'), { decision: 'public', referenceRequired: true })
    assert.deepEqual(calls.map(({ method, path }) => [method, path]), [
      ['GET', '/api/v1/me'],
      ['POST', '/api/v1/problems/problem-1/ai-inputs'],
      ['GET', '/api/v1/problems/problem-1/ai-inputs/job-1'],
      ['PATCH', '/api/v1/problems/problem-1/ai-inputs/proposal-1'],
    ])
    assert.ok(calls.filter((call) => call.method === 'POST' || call.method === 'PATCH').every((call) => call.headers.get('X-CSRF-Token') === 'authoring-csrf'))
  })

  it('rejects a decision receipt that differs from the requested choice', async () => {
    setup(() => new Response(JSON.stringify({ decision: 'hidden', referenceRequired: false }), { headers: { 'Content-Type': 'application/json' } }))
    await assert.rejects(decideTeacherAiInput('problem-1', 'proposal-1', 'public'), (error: unknown) => error instanceof ApiError && error.code === 'INVALID_RESPONSE')
  })

  it('maps only the documented problem draft fields and requires explicit valid float tolerances', () => {
    const details = { ...emptyProblemDetailsDraft, title: 'Pair sum', difficulty: 'Easy' as const, tags: ['math'], statementMarkdown: 'Add values.', inputFormat: 'Two integers', outputFormat: 'Their sum', constraints: 'Integers' }
    const evaluation = { ...emptyProblemEvaluationDraft, timeMs: '1000', memoryMiB: '64', marks: '5', executionPercent: '100', aiPercent: '0' }
    const starters = { ...emptyProblemStarterDraft, Python: 'print(0)', 'C++': 'int main() {}', JavaScript: 'console.log(0)' }
    const result = buildProblemPayload(details, evaluation, starters)
    assert.ok('value' in result)
    if ('value' in result) {
      assert.deepEqual(result.value.starters, { python: 'print(0)', cpp: 'int main() {}', javascript: 'console.log(0)' })
      assert.equal(result.value.difficulty, 'easy')
      assert.equal(result.value.executionPercent, 100)
    }
    assert.match(buildProblemPayload(details, { ...evaluation, comparison: 'float' }, starters).error ?? '', /tolerances/i)
    assert.match(buildProblemPayload({ ...details, title: '' }, evaluation, starters).error ?? '', /complete the title/i)
  })

  it('rejects time limits above the Teacher settings maximum', () => {
    const { details, evaluation, starters } = validProblemPayloadInputs()
    const result = buildProblemPayload(details, { ...evaluation, timeMs: '1001' }, starters, restrictiveTeacherSettings)
    assert.match('error' in result ? result.error : '', /maximums: 1000 ms and 64 mib/i)
  })

  it('rejects memory limits above the Teacher settings maximum', () => {
    const { details, evaluation, starters } = validProblemPayloadInputs()
    const result = buildProblemPayload(details, { ...evaluation, memoryMiB: '65' }, starters, restrictiveTeacherSettings)
    assert.match('error' in result ? result.error : '', /maximums: 1000 ms and 64 mib/i)
  })

  it('omits starter code for languages disabled by Teacher settings', () => {
    const { details, evaluation, starters } = validProblemPayloadInputs()
    const settings = { ...restrictiveTeacherSettings, enabledLanguages: ['cpp'] as TeacherSettings['enabledLanguages'] }
    const result = buildProblemPayload(details, evaluation, starters, settings)
    assert.ok('value' in result)
    if ('value' in result) assert.deepEqual(result.value.starters, { cpp: 'int main() {}' })
  })

  it('forces execution 100% and AI 0% when AI is disabled', () => {
    const { details, evaluation, starters } = validProblemPayloadInputs()
    const result = buildProblemPayload(details, { ...evaluation, executionPercent: '5', aiPercent: '95' }, starters, { ...restrictiveTeacherSettings, aiEnabled: false })
    assert.ok('value' in result)
    if ('value' in result) {
      assert.equal(result.value.executionPercent, 100)
      assert.equal(result.value.aiPercent, 0)
    }
  })

  it('preserves default language and entered scoring behavior when settings are omitted', () => {
    const { details, evaluation, starters } = validProblemPayloadInputs()
    const result = buildProblemPayload(details, evaluation, starters)
    assert.ok('value' in result)
    if ('value' in result) {
      assert.deepEqual(result.value.starters, { python: 'print(0)', cpp: 'int main() {}', javascript: 'console.log(0)' })
      assert.equal(result.value.executionPercent, 80)
      assert.equal(result.value.aiPercent, 20)
    }
  })

  it('submits reference verification/publication and test publication/release through documented routes', async () => {
    const calls = setup((path, method, init) => {
      const body = JSON.parse(String(init?.body ?? '{}')) as Record<string, unknown>
      if (method === 'POST' && path === '/api/v1/problems') return new Response(JSON.stringify({ id: 'problem-1', version: 1 }), { headers: { 'Content-Type': 'application/json' }, status: 201 })
      if (path.endsWith('/references')) return new Response(JSON.stringify({ id: 'reference-1', version: 2, verification: 'pendingVerification' }), { headers: { 'Content-Type': 'application/json' }, status: 201 })
      if (path.endsWith('/verify')) return new Response(JSON.stringify({ id: 'job-1', state: 'succeeded', verdict: 'Accepted' }), { headers: { 'Content-Type': 'application/json' } })
      if (path.endsWith('/problems/problem-1/publish')) return new Response(JSON.stringify({ version: 2, versionId: 'published-version-uuid', status: 'published' }), { headers: { 'Content-Type': 'application/json' } })
      if (path.endsWith('/teacher/tests/test-1/publish')) return new Response(JSON.stringify({ id: 'test-1', version: 2 }), { headers: { 'Content-Type': 'application/json' } })
      if (path.endsWith('/teacher/tests/test-1/release')) return new Response(JSON.stringify({ releasedAt: '2026-12-17T12:00:00Z' }), { headers: { 'Content-Type': 'application/json' } })
      return new Response(JSON.stringify(body))
    })
    assert.deepEqual(await createTeacherProblem({ title: 'Pair sum' }), { id: 'problem-1', version: 1 })
    assert.deepEqual(await saveTeacherReference('problem-1', { version: 1, language: 'python', source: 'print(1)' }), { id: 'reference-1', version: 2, verification: 'pendingVerification' })
    assert.deepEqual(await verifyTeacherReference('problem-1', { version: 2, referenceId: 'reference-1' }), { id: 'job-1', state: 'succeeded', verdict: 'Accepted' })
    assert.deepEqual(await publishTeacherProblem('problem-1', { version: 2, coverageConfirmed: true }), { version: 2, versionId: 'published-version-uuid' })
    assert.deepEqual(await publishTeacherTest('test-1', 1), { id: 'test-1', version: 2 })
    assert.deepEqual(await releaseTeacherTestResults('test-1', 2), { releasedAt: '2026-12-17T12:00:00Z' })
    const mutations = calls.filter((call) => call.method === 'POST' && call.path !== '/api/v1/me')
    assert.equal(mutations.length, 6)
    assert.ok(mutations.every((call) => call.headers.get('X-CSRF-Token') === 'authoring-csrf'))
    assert.ok(calls.some((call) => call.path === '/api/v1/problems/problem-1/verify' && JSON.parse(call.body ?? '{}').referenceId === 'reference-1'))
  })

  it('counts publication coverage without returning hidden case contents', async () => {
    setup((path) => {
      assert.match(path, /\/problems\/problem-1\/cases/)
      return new Response(JSON.stringify({ version: 2, nextCursor: null, items: [
        { id: 'p1', visibility: 'public', input: 'public input', expected: 'public output', weight: 1, edge: false, maxSize: false },
        { id: 'h1', visibility: 'hidden', input: 'private input', expected: 'private output', weight: 1, edge: true, maxSize: false },
        { id: 'h2', visibility: 'hidden', input: 'private input 2', expected: 'private output 2', weight: 1, edge: false, maxSize: true },
      ] }), { headers: { 'Content-Type': 'application/json' } })
    })
    const result = await loadTeacherProblemCoverage('problem-1')
    assert.deepEqual(result, { version: 2, publicCount: 1, hiddenCount: 2, hasEdge: true, hasMaxSize: true, hasHiddenScoringCase: true, hasPublicScoringCase: true, complete: true })
    assert.equal(JSON.stringify(result).includes('private input'), false)
  })

  it('submits student assignments and rejudge requests through the documented staff APIs', async () => {
    const calls = setup((path, method) => {
      assert.equal(method, 'POST')
      if (path.endsWith('/assignments')) return new Response(JSON.stringify({ version: 3, assignmentIds: ['a1'], mailIntents: ['m1'] }), { headers: { 'Content-Type': 'application/json' } })
      return new Response(JSON.stringify({ id: 'job-1', state: 'pending' }), { headers: { 'Content-Type': 'application/json' }, status: 202 })
    })
    assert.deepEqual(await assignTeacherStudents('test-1', [' student-1 ', 'student-1']), { version: 3, assignmentCount: 1, queuedMailCount: 1 })
    assert.deepEqual(await requestTeacherRejudge('submission-1', { reason: 'Review request', targetVersion: 'published-version-id' }), { id: 'job-1', state: 'pending' })
    const mutations = calls.filter((call) => call.method === 'POST')
    assert.deepEqual(JSON.parse(mutations[0].body ?? '{}').studentIds, ['student-1'])
    assert.deepEqual(JSON.parse(mutations[1].body ?? '{}'), { reason: 'Review request', targetVersion: 'published-version-id' })
    assert.ok(mutations.every((call) => call.headers.get('X-CSRF-Token') === 'authoring-csrf'))
    await assert.rejects(requestTeacherRejudge('submission-1', { reason: ' ', targetVersion: ' ' }), (error: unknown) => error instanceof ApiError && error.code === 'VALIDATION')
  })

  it('rejects malformed service receipts instead of claiming success', async () => {
    setup(() => new Response(JSON.stringify({ state: 'succeeded' }), { headers: { 'Content-Type': 'application/json' } }))
    await assert.rejects(createTeacherProblem({}), (error: unknown) => error instanceof ApiError && error.code === 'INVALID_RESPONSE')
  })
})
