import { ApiError, apiGet, apiPatch, apiPost } from './client.ts'
import type { ProblemDetailsDraft } from '../pages/teacher/problemDetailsDraft.ts'
import type { ProblemEvaluationDraft, ProblemStarterDraft } from '../pages/teacher/problemConfiguration.ts'
import { parseTeacherCasePage } from './teacherReview.ts'

export function buildProblemPayload(
  details: ProblemDetailsDraft,
  evaluation: ProblemEvaluationDraft,
  starters: ProblemStarterDraft,
  settings?: TeacherSettings,
) {
  if (![details.title, details.statementMarkdown, details.inputFormat, details.outputFormat, details.constraints, details.difficulty].every((value) => value.trim())) return { error: 'Complete the title, difficulty, statement, input format, output format and constraints before creating the draft.' } as const
  const absTol = Number(evaluation.absTol), relTol = Number(evaluation.relTol)
  if (evaluation.comparison === 'float' && (![absTol, relTol].every((value) => Number.isFinite(value) && value >= 0 && value <= 1) || absTol + relTol === 0)) return { error: 'Enter absolute and relative tolerances between 0 and 1, with at least one greater than zero.' } as const
  const timeMs = Number(evaluation.timeMs), memoryMiB = Number(evaluation.memoryMiB), marks = Number(evaluation.marks)
  if (!Number.isSafeInteger(timeMs) || timeMs < 1 || !Number.isSafeInteger(memoryMiB) || memoryMiB < 1 || !Number.isFinite(marks) || marks <= 0) return { error: 'Enter positive whole-number time and memory limits and positive marks.' } as const
  if (settings && (timeMs > settings.maxTimeMs || memoryMiB > settings.maxMemoryMiB)) return { error: `Limits exceed platform policy. Maximums: ${settings.maxTimeMs} ms and ${settings.maxMemoryMiB} MiB.` } as const

  let executionPercent: number | undefined
  let aiPercent: number | undefined
  if (settings?.aiEnabled === false) {
    executionPercent = 100
    aiPercent = 0
  } else if (evaluation.executionPercent.trim() || evaluation.aiPercent.trim()) {
    executionPercent = Number(evaluation.executionPercent)
    aiPercent = Number(evaluation.aiPercent)
    if (!Number.isFinite(executionPercent) || !Number.isFinite(aiPercent) || executionPercent < 0 || executionPercent > 100 || aiPercent < 0 || aiPercent > 100 || executionPercent + aiPercent !== 100) return { error: 'Execution and AI weights must both be numbers that total 100%.' } as const
  }

  const tags = details.tags.map((tag) => tag.trim()).filter(Boolean)
  if (tags.some((tag) => tag.length > 40) || tags.length > 20 || new Set(tags.map((tag) => tag.toLowerCase())).size !== tags.length) return { error: 'Use at most 20 unique tags, each no longer than 40 characters.' } as const
  const languageCodes = { Python: 'python', 'C++': 'cpp', JavaScript: 'javascript' } as const
  const enabledLanguages = settings?.enabledLanguages ?? Object.values(languageCodes)
  const filteredStarters = Object.fromEntries(
    Object.entries(starters)
      .filter(([language]) => enabledLanguages.includes(languageCodes[language as keyof typeof languageCodes]))
      .map(([language, source]) => [languageCodes[language as keyof typeof languageCodes], source]),
  )

  return { value: {
    title: details.title.trim(), statementMarkdown: details.statementMarkdown,
    inputFormat: details.inputFormat, outputFormat: details.outputFormat, constraints: details.constraints,
    difficulty: details.difficulty.trim().toLowerCase(), tags, timeMs, memoryMiB, marks,
    starters: filteredStarters,
    ...(evaluation.markingNotes.trim() ? { markingNotes: evaluation.markingNotes } : {}),
    comparison: evaluation.comparison === 'float' ? { mode: 'float' as const, absTol, relTol } : { mode: evaluation.comparison },
    ...(evaluation.countPublic ? { countPublic: evaluation.countPublic === 'yes' } : {}),
    ...(evaluation.stopOnFailure ? { stopOnFailure: evaluation.stopOnFailure === 'yes' } : {}),
    ...(executionPercent !== undefined ? { executionPercent, aiPercent } : {}),
  } } as const
}

function object(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) throw new ApiError('The service returned an unsupported authoring response.', 502, 'INVALID_RESPONSE')
  return value as Record<string, unknown>
}
function positiveVersion(row: Record<string, unknown>) {
  if (!Number.isSafeInteger(row.version) || Number(row.version) < 1) throw new ApiError('The service returned an unsupported version.', 502, 'INVALID_RESPONSE')
  return Number(row.version)
}


export type TeacherLanguage = 'python' | 'cpp' | 'javascript'

export type TeacherSettings = {
  enabledLanguages: TeacherLanguage[]
  maxTimeMs: number
  maxMemoryMiB: number
  aiEnabled: boolean
}

const teacherLanguageCodes: TeacherLanguage[] = ['python', 'cpp', 'javascript']

export function parseTeacherSettings(value: unknown): TeacherSettings {
  const row = object(value)

  if (
    !Array.isArray(row.enabledLanguages)
    || !row.enabledLanguages.every((language) =>
      typeof language === 'string' && teacherLanguageCodes.includes(language as TeacherLanguage))
    || new Set(row.enabledLanguages).size !== row.enabledLanguages.length
    || !Number.isSafeInteger(row.maxTimeMs) || Number(row.maxTimeMs) < 1
    || !Number.isSafeInteger(row.maxMemoryMiB) || Number(row.maxMemoryMiB) < 1
    || typeof row.aiEnabled !== 'boolean'
  ) {
    throw new ApiError('The service returned unsupported Teacher settings.', 502, 'INVALID_RESPONSE')
  }

  return {
    enabledLanguages: row.enabledLanguages as TeacherLanguage[],
    maxTimeMs: Number(row.maxTimeMs),
    maxMemoryMiB: Number(row.maxMemoryMiB),
    aiEnabled: row.aiEnabled,
  }
}

export async function loadTeacherSettings(signal?: AbortSignal): Promise<TeacherSettings> {
  return parseTeacherSettings(await apiGet('/teacher/settings', signal))
}

export type TeacherPublishedProblem = {
  versionId: string
  problemId: string
  title: string
  difficulty: string
}

export function parseTeacherPublishedProblem(value: unknown): TeacherPublishedProblem {
  const row = object(value)

  if (
    typeof row.versionId !== 'string' || !row.versionId
    || typeof row.problemId !== 'string' || !row.problemId
    || typeof row.title !== 'string' || !row.title
    || typeof row.difficulty !== 'string' || !row.difficulty
  ) {
    throw new ApiError('The service returned an unsupported published problem.', 502, 'INVALID_RESPONSE')
  }

  return {
    versionId: row.versionId,
    problemId: row.problemId,
    title: row.title,
    difficulty: row.difficulty,
  }
}

export async function loadTeacherPublishedProblems(signal?: AbortSignal): Promise<TeacherPublishedProblem[]> {
  const items: TeacherPublishedProblem[] = []
  const seenCursors = new Set<string>()
  let cursor = ''

  for (let page = 0; page < 100; page += 1) {
    const query = new URLSearchParams({ limit: '100' })
    if (cursor) query.set('cursor', cursor)

    const envelope = object(await apiGet(`/teacher/published-problems?${query}`, signal))

    if (!Array.isArray(envelope.items)) {
      throw new ApiError('The service returned an unsupported published-problems page.', 502, 'INVALID_RESPONSE')
    }

    items.push(...envelope.items.map(parseTeacherPublishedProblem))

    if (envelope.nextCursor === null || envelope.nextCursor === undefined || envelope.nextCursor === '') {
      return items
    }

    if (typeof envelope.nextCursor !== 'string' || seenCursors.has(envelope.nextCursor)) {
      throw new ApiError('The service returned an invalid published-problems cursor.', 502, 'INVALID_RESPONSE')
    }

    seenCursors.add(envelope.nextCursor)
    cursor = envelope.nextCursor
  }

  throw new ApiError('Too many published problem pages were returned. Narrow the list and try again.', 502, 'INVALID_RESPONSE')
}

export type TeacherAiInputDecision = 'public' | 'hidden' | 'reject'
export type TeacherAiInputProposal = { id: string; decision: TeacherAiInputDecision | null; input: string }
export type TeacherAiInputJob = { version: number; state: 'pending' | 'proposed' | 'disabled' | 'unavailable'; mock: boolean; inputs: TeacherAiInputProposal[] }

const aiInputDecisions = ['public', 'hidden', 'reject'] as const
const aiInputJobStates = ['pending', 'proposed', 'disabled', 'unavailable'] as const

export function parseTeacherAiInputJob(value: unknown): TeacherAiInputJob {
  const row = object(value)
  if (typeof row.state !== 'string' || !aiInputJobStates.includes(row.state as TeacherAiInputJob['state']) || !Array.isArray(row.inputs)) {
    throw new ApiError('The service returned an unsupported suggestion job.', 502, 'INVALID_RESPONSE')
  }
  if (row.mock !== undefined && row.mock !== true) throw new ApiError('The service returned an unsupported suggestion provider marker.', 502, 'INVALID_RESPONSE')
  const inputs = row.inputs.map((value): TeacherAiInputProposal => {
    const item = object(value)
    if (typeof item.id !== 'string' || !item.id || typeof item.input !== 'string' || (item.decision !== null && (typeof item.decision !== 'string' || !aiInputDecisions.includes(item.decision as TeacherAiInputDecision)))) {
      throw new ApiError('The service returned an unsupported suggestion.', 502, 'INVALID_RESPONSE')
    }
    return { id: item.id, decision: item.decision as TeacherAiInputDecision | null, input: item.input }
  })
  return { version: positiveVersion(row), state: row.state as TeacherAiInputJob['state'], mock: row.mock === true, inputs }
}

export function parseTeacherAiInputRequest(value: unknown): { id: string } {
  const row = object(value)
  if (typeof row.id !== 'string' || !row.id) throw new ApiError('The service returned an unsupported suggestion job receipt.', 502, 'INVALID_RESPONSE')
  return { id: row.id }
}

export function parseTeacherAiInputDecision(value: unknown, choice: TeacherAiInputDecision): { decision: TeacherAiInputDecision; referenceRequired: boolean } {
  const row = object(value)
  if (typeof row.decision !== 'string' || !aiInputDecisions.includes(row.decision as TeacherAiInputDecision) || row.decision !== choice || typeof row.referenceRequired !== 'boolean') {
    throw new ApiError('The service returned an unsupported suggestion decision.', 502, 'INVALID_RESPONSE')
  }
  return { decision: row.decision as TeacherAiInputDecision, referenceRequired: row.referenceRequired }
}

export async function requestTeacherAiInputs(problemId: string, version: number) {
  if (!Number.isSafeInteger(version) || version < 1) throw new ApiError('The requested problem version is invalid.', 0, 'INVALID_VERSION')
  return parseTeacherAiInputRequest(await apiPost(`/problems/${encodeURIComponent(problemId)}/ai-inputs`, { version }))
}

export async function getTeacherAiInputs(problemId: string, jobId: string, signal?: AbortSignal) {
  return parseTeacherAiInputJob(await apiGet(`/problems/${encodeURIComponent(problemId)}/ai-inputs/${encodeURIComponent(jobId)}`, signal))
}

export async function decideTeacherAiInput(problemId: string, proposalId: string, choice: TeacherAiInputDecision) {
  return parseTeacherAiInputDecision(await apiPatch(`/problems/${encodeURIComponent(problemId)}/ai-inputs/${encodeURIComponent(proposalId)}`, { choice }), choice)
}

export async function createTeacherProblem(payload: Record<string, unknown>) {
  const row = object(await apiPost('/problems', payload))
  if (typeof row.id !== 'string') throw new ApiError('The service returned an unsupported problem receipt.', 502, 'INVALID_RESPONSE')
  return { id: row.id, version: positiveVersion(row) }
}

export async function saveTeacherReference(problemId: string, input: { version: number; language: string; source: string }) {
  const row = object(await apiPost(`/problems/${encodeURIComponent(problemId)}/references`, input))
  if (typeof row.id !== 'string') throw new ApiError('The service returned an unsupported reference receipt.', 502, 'INVALID_RESPONSE')
  return { id: row.id, version: positiveVersion(row), verification: typeof row.verification === 'string' ? row.verification : 'unavailable' }
}

export async function verifyTeacherReference(problemId: string, input: { version: number; referenceId: string }) {
  const row = object(await apiPost(`/problems/${encodeURIComponent(problemId)}/verify`, input))
  if (typeof row.id !== 'string' || typeof row.state !== 'string' || !(row.verdict === null || typeof row.verdict === 'string')) throw new ApiError('The service returned an unsupported verification status.', 502, 'INVALID_RESPONSE')
  const parsed = parseTeacherReferenceVerification({ referenceId: input.referenceId, version: input.version, id: row.id, state: row.state, verdict: row.verdict }, input)
  return { id: parsed.id as string, state: parsed.state, verdict: parsed.verdict }
}

export type TeacherVerificationState = 'notRequested' | 'pending' | 'retry' | 'leased' | 'succeeded' | 'exhausted'
export type TeacherReferenceVerification = { referenceId: string; version: number; id: string | null; state: TeacherVerificationState; verdict: string | null }
export function parseTeacherReferenceVerification(value: unknown, expected: { referenceId: string; version: number }): TeacherReferenceVerification {
  const row = object(value)
  const states: TeacherVerificationState[] = ['notRequested', 'pending', 'retry', 'leased', 'succeeded', 'exhausted']
  if (row.referenceId !== expected.referenceId || row.version !== expected.version || typeof row.state !== 'string' || !states.includes(row.state as TeacherVerificationState) || !(row.id === null || typeof row.id === 'string') || !(row.verdict === null || typeof row.verdict === 'string')) throw new ApiError('The service returned an unsupported verification status.', 502, 'INVALID_RESPONSE')
  if (row.state === 'notRequested' && (row.id !== null || row.verdict !== null)) throw new ApiError('The service returned an inconsistent verification status.', 502, 'INVALID_RESPONSE')
  return { referenceId: expected.referenceId, version: expected.version, id: row.id as string | null, state: row.state as TeacherVerificationState, verdict: row.verdict as string | null }
}
export async function loadTeacherReferenceVerification(problemId: string, referenceId: string, version: number, signal?: AbortSignal) {
  const value = await apiGet(`/problems/${encodeURIComponent(problemId)}/references/${encodeURIComponent(referenceId)}/verification`, signal)
  return parseTeacherReferenceVerification(value, { referenceId, version })
}

export function formatTeacherVerificationStatus(state: string, verdict: string | null) {
  if (state === 'succeeded') return verdict === 'Accepted' ? 'Verification succeeded · Accepted.' : `Verification completed with verdict ${verdict ?? 'Unavailable'}.`
  if (state === 'pending' || state === 'leased' || state === 'retry') return `Verification job is ${state}; the service has not returned a terminal verdict yet.`
  if (state === 'exhausted') return `Verification could not complete${verdict ? ` · ${verdict}` : ''}.`
  return `Verification status: ${state}${verdict ? ` · ${verdict}` : ''}.`
}

export async function publishTeacherProblem(problemId: string, input: { version: number; coverageConfirmed: true }) {
  const row = object(await apiPost(`/problems/${encodeURIComponent(problemId)}/publish`, input))
  if (typeof row.versionId !== 'string' || row.status !== 'published') throw new ApiError('The service returned an unsupported publication receipt.', 502, 'INVALID_RESPONSE')
  return { version: positiveVersion(row), versionId: row.versionId }
}

export async function publishTeacherTest(testId: string, version: number) {
  const row = object(await apiPost(`/teacher/tests/${encodeURIComponent(testId)}/publish`, { version }))
  if (typeof row.id !== 'string' || !Number.isSafeInteger(row.version)) throw new ApiError('The service returned an unsupported test publication receipt.', 502, 'INVALID_RESPONSE')
  return { id: row.id, version: Number(row.version) }
}

export async function assignTeacherStudents(testId: string, studentIds: string[]) {
  const uniqueIds = [...new Set(studentIds.map((id) => id.trim()).filter(Boolean))]
  if (!uniqueIds.length) throw new ApiError('Enter at least one Student account ID.', 422, 'VALIDATION')
  const row = object(await apiPost(`/teacher/tests/${encodeURIComponent(testId)}/assignments`, { studentIds: uniqueIds }))
  if (!Number.isSafeInteger(row.version) || !Array.isArray(row.assignmentIds) || !Array.isArray(row.mailIntents)) throw new ApiError('The service returned an unsupported assignment receipt.', 502, 'INVALID_RESPONSE')
  return { version: Number(row.version), assignmentCount: row.assignmentIds.length, queuedMailCount: row.mailIntents.length }
}

export async function requestTeacherRejudge(submissionId: string, input: { reason: string; targetVersion: string }) {
  const reason = input.reason.trim(), targetVersion = input.targetVersion.trim()
  if (!reason || !targetVersion) throw new ApiError('Enter the rejudge reason and the exact published problem version ID.', 422, 'VALIDATION')
  const row = object(await apiPost(`/teacher/submissions/${encodeURIComponent(submissionId)}/rejudge`, { reason, targetVersion }))
  if (typeof row.id !== 'string' || typeof row.state !== 'string') throw new ApiError('The service returned an unsupported rejudge receipt.', 502, 'INVALID_RESPONSE')
  return { id: row.id, state: row.state }
}

export async function releaseTeacherTestResults(testId: string, version: number, options: { results?: boolean; standings?: boolean } = {}) {
  const results = options.results ?? true, standings = options.standings ?? false
  const row = object(await apiPost(`/teacher/tests/${encodeURIComponent(testId)}/release`, { version, results, standings }))
  const releasedAt = row.releasedAt === null || row.releasedAt === undefined ? null : (typeof row.releasedAt === 'string' && Number.isFinite(Date.parse(row.releasedAt)) ? row.releasedAt : (() => { throw new ApiError('The service returned an unsupported release receipt.', 502, 'INVALID_RESPONSE') })())
  const standingsReleasedAt = row.standingsReleasedAt === null || row.standingsReleasedAt === undefined ? null : (typeof row.standingsReleasedAt === 'string' && Number.isFinite(Date.parse(row.standingsReleasedAt)) ? row.standingsReleasedAt : (() => { throw new ApiError('The service returned an unsupported release receipt.', 502, 'INVALID_RESPONSE') })())
  return options.results === undefined && options.standings === undefined ? { releasedAt } : { releasedAt, standingsReleasedAt }
}

export async function loadTeacherProblemCoverage(problemId: string, signal?: AbortSignal) {
  const cases: ReturnType<typeof parseTeacherCasePage>['items'] = []
  let cursor = ''
  let version = 0
  for (let page = 0; page < 3; page += 1) {
    const query = new URLSearchParams({ limit: '100' })
    if (cursor) query.set('cursor', cursor)
    const envelope = object(await apiGet(`/problems/${encodeURIComponent(problemId)}/cases?${query}`, signal))
    const result = parseTeacherCasePage(envelope)
    version = result.version
    cases.push(...result.items)
    cursor = typeof envelope.nextCursor === 'string' ? envelope.nextCursor : ''
    if (!cursor) break
  }
  const publicCases = cases.filter((item) => item.visibility === 'public')
  const hiddenCases = cases.filter((item) => item.visibility === 'hidden')
  return {
    version,
    publicCount: publicCases.length,
    hiddenCount: hiddenCases.length,
    hasEdge: hiddenCases.some((item) => item.edge),
    hasMaxSize: hiddenCases.some((item) => item.maxSize),
    hasHiddenScoringCase: hiddenCases.some((item) => item.weight > 0),
    hasPublicScoringCase: publicCases.some((item) => item.weight > 0),
    complete: !cursor,
  }
}


export async function saveTeacherTestDraft(payload: Record<string, unknown>, current?: { id: string; version: number }) {
  const row = object(current
    ? await apiPatch(`/teacher/tests/${encodeURIComponent(current.id)}`, { ...payload, version: current.version })
    : await apiPost('/teacher/tests', payload))
  if (typeof row.id !== 'string' || !row.id || (current && row.id !== current.id)) throw new ApiError('The service returned an unsupported test receipt.', 502, 'INVALID_RESPONSE')
  return { id: row.id, version: positiveVersion(row) }
}
