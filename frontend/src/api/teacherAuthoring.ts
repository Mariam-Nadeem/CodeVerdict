import { ApiError, apiGet, apiPatch, apiPost } from './client.ts'
import type { ProblemDetailsDraft } from '../pages/teacher/problemDetailsDraft.ts'
import type { ProblemEvaluationDraft, ProblemStarterDraft } from '../pages/teacher/problemConfiguration.ts'
import { parseTeacherCasePage } from './teacherReview.ts'

export function buildProblemPayload(details: ProblemDetailsDraft, evaluation: ProblemEvaluationDraft, starters: ProblemStarterDraft) {
  if (![details.title, details.statementMarkdown, details.inputFormat, details.outputFormat, details.constraints, details.difficulty].every((value) => value.trim())) return { error: 'Complete the title, difficulty, statement, input format, output format and constraints before creating the draft.' } as const
  if (evaluation.comparison === 'float') return { error: 'Floating-point comparison needs absolute and relative tolerance fields; those are not available in this form yet.' } as const
  const timeMs = Number(evaluation.timeMs), memoryMiB = Number(evaluation.memoryMiB), marks = Number(evaluation.marks)
  if (!Number.isSafeInteger(timeMs) || timeMs < 1 || !Number.isSafeInteger(memoryMiB) || memoryMiB < 1 || !Number.isFinite(marks) || marks <= 0) return { error: 'Enter positive whole-number time and memory limits and positive marks.' } as const
  let executionPercent: number | undefined
  let aiPercent: number | undefined
  if (evaluation.executionPercent.trim() || evaluation.aiPercent.trim()) {
    executionPercent = Number(evaluation.executionPercent)
    aiPercent = Number(evaluation.aiPercent)
    if (!Number.isFinite(executionPercent) || !Number.isFinite(aiPercent) || executionPercent < 0 || executionPercent > 100 || aiPercent < 0 || aiPercent > 100 || executionPercent + aiPercent !== 100) return { error: 'Execution and AI weights must both be numbers that total 100%.' } as const
  }
  const tags = details.tags.map((tag) => tag.trim()).filter(Boolean)
  if (tags.some((tag) => tag.length > 40) || tags.length > 20 || new Set(tags.map((tag) => tag.toLowerCase())).size !== tags.length) return { error: 'Use at most 20 unique tags, each no longer than 40 characters.' } as const
  const languageCodes = { Python: 'python', 'C++': 'cpp', JavaScript: 'javascript' } as const
  return { value: {
    title: details.title.trim(), statementMarkdown: details.statementMarkdown,
    inputFormat: details.inputFormat, outputFormat: details.outputFormat, constraints: details.constraints,
    difficulty: details.difficulty.trim().toLowerCase(), tags, timeMs, memoryMiB, marks,
    starters: Object.fromEntries(Object.entries(starters).map(([language, source]) => [languageCodes[language as keyof typeof languageCodes], source])),
    ...(evaluation.markingNotes.trim() ? { markingNotes: evaluation.markingNotes } : {}),
    comparison: { mode: evaluation.comparison },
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
  return { id: row.id, state: row.state, verdict: row.verdict as string | null }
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

export async function releaseTeacherTestResults(testId: string, version: number) {
  const row = object(await apiPost(`/teacher/tests/${encodeURIComponent(testId)}/release`, { version, results: true }))
  if (typeof row.releasedAt !== 'string' || !Number.isFinite(Date.parse(row.releasedAt))) throw new ApiError('The service returned an unsupported release receipt.', 502, 'INVALID_RESPONSE')
  return { releasedAt: row.releasedAt }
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
