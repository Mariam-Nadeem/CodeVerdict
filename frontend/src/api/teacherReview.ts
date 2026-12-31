
import { ApiError, apiDownload, apiGet, apiPost } from './client.ts'
import { parsePage, parseTeacherTestPage } from './teacherContracts.ts'

function object(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) throw new Error('The staff response is unsupported.')
  return value as Record<string, unknown>
}
function string(value: unknown): string { if (typeof value !== 'string') throw new Error('The staff response is unsupported.'); return value }
function nullableString(value: unknown): string | null { if (value === null) return null; return string(value) }
function nullableNumber(value: unknown): number | null { if (value === null) return null; if (typeof value !== 'number' || !Number.isFinite(value)) throw new Error('The staff response is unsupported.'); return value }

export type TeacherSubmissionSummary = { id: string; student: string; problemId: string; score: number | null; submittedAt: string; status: string; verdict: string | null; gradeScore: number | null; gradeRevision: number }
export function parseTeacherSubmission(value: unknown): TeacherSubmissionSummary {
  const row = object(value), job = object(row.job)
  const grades = Array.isArray(row.grades) ? row.grades : []
  const latest = grades.length ? object(grades[0]) : null
  if (latest && (typeof latest.revision !== 'number' || !Number.isSafeInteger(latest.revision))) throw new Error('The staff grade revision is unsupported.')
  return { id: string(row.id), student: string(row.student), problemId: string(row.bank), score: nullableNumber(row.score), submittedAt: string(row.submitted_at), status: string(job.state), verdict: nullableString(job.verdict), gradeScore: latest ? nullableNumber(latest.score) : null, gradeRevision: latest ? latest.revision as number : 0 }
}
export type TeacherSubmissionPage = { kind: 'select-test'; tests: ReturnType<typeof parseTeacherTestPage>['items'] } | { kind: 'submissions'; items: TeacherSubmissionSummary[]; nextCursor: string | null }
export async function loadTeacherSubmissions(key: string, signal: AbortSignal): Promise<TeacherSubmissionPage> {
  const [testId, cursor = ''] = key.split('|', 2)
  if (!testId) return { kind: 'select-test', tests: parseTeacherTestPage(await apiGet('/teacher/tests?limit=25', signal)).items }
  const params = new URLSearchParams({ limit: '25' })
  if (cursor) params.set('cursor', cursor)
  const page = parsePage(await apiGet(`/teacher/tests/${encodeURIComponent(testId)}/submissions?${params}`, signal), parseTeacherSubmission)
  return { kind: 'submissions', ...page }
}

export type TeacherResultsCsvDownload = { blob: Blob; filename: string }

function safeCsvFilename(filename: string | null, testId: string) {
  const basename = filename?.replaceAll('\\', '/').split('/').at(-1)?.trim()
  const sanitized = basename?.split('').map((character) => {
    const code = character.charCodeAt(0)
    return code <= 0x1f || code === 0x7f || /[<>:"|?*]/.test(character) ? '_' : character
  }).join('')
  if (sanitized && sanitized !== '.' && sanitized !== '..') return sanitized
  const safeId = testId.replace(/[^a-zA-Z0-9_-]/g, '_') || 'test'
  return `results-${safeId}.csv`
}

export async function downloadTeacherResultsCsv(testId: string): Promise<TeacherResultsCsvDownload> {
  const selectedTestId = testId.trim()
  if (!selectedTestId) throw new ApiError('Select a test before exporting results.', 0, 'VALIDATION')
  const response = await apiDownload(`/teacher/tests/${encodeURIComponent(selectedTestId)}/results.csv`)
  return { blob: response.blob, filename: safeCsvFilename(response.filename, selectedTestId) }
}

export function createSingleFlightCsvDownload(
  download: (testId: string) => Promise<TeacherResultsCsvDownload> = downloadTeacherResultsCsv,
) {
  let inFlight = false
  return async (testId: string, onStart?: () => void): Promise<TeacherResultsCsvDownload | null> => {
    if (inFlight) return null
    inFlight = true
    onStart?.()
    try { return await download(testId) } finally { inFlight = false }
  }
}

export function teacherResultsCsvErrorMessage(error: unknown) {
  if (!(error instanceof ApiError)) return 'The results CSV could not be downloaded. Try again.'
  if (error.status === 0) return 'The service could not be reached. Check your connection and try again.'
  if (error.status === 401) return 'Your Teacher session has expired. Sign in again to export results.'
  if (error.status === 403) return 'Only an authorized Teacher can export this test’s results.'
  if (error.status === 404) return 'This test was not found or is not available to your account.'
  if (error.status === 409 && error.code === 'NOT_CLOSED') return 'Results can be exported after the test has closed.'
  if (error.status === 409 && error.code === 'GRADING_PENDING') return 'Grading is still in progress. Refresh this page and try again later.'
  if (error.status === 409) return 'The test is not ready for export. Refresh this page and try again.'
  if (error.status === 503) return 'Results export is temporarily unavailable. Try again later.'
  return 'The results CSV could not be downloaded. Try again.'
}

export type TeacherProblemRejudgeCounts = { pending: number; leased: number; retry: number; succeeded: number; exhausted: number }
export type TeacherProblemRejudgeProgress = { testId: string; problemId: string; targetVersion: string; counts: TeacherProblemRejudgeCounts }
export type TeacherProblemRejudgeReceipt = { testId: string; problemId: string; targetVersion: string; queued: number }

function nonnegativeCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
}

export function parseTeacherProblemRejudgeProgress(value: unknown, expected: { testId: string; problemId: string; targetVersion: string }): TeacherProblemRejudgeProgress {
  const row = object(value), counts = object(row.counts)
  const validIds = row.testId === expected.testId && row.problemId === expected.problemId && row.targetVersion === expected.targetVersion
  if (!validIds || !nonnegativeCount(counts.pending) || !nonnegativeCount(counts.leased) || !nonnegativeCount(counts.retry) || !nonnegativeCount(counts.succeeded) || !nonnegativeCount(counts.exhausted)) {
    throw new ApiError('The service returned unsupported rejudge progress.', 502, 'INVALID_RESPONSE')
  }
  return {
    testId: expected.testId, problemId: expected.problemId, targetVersion: expected.targetVersion,
    counts: { pending: counts.pending, leased: counts.leased, retry: counts.retry, succeeded: counts.succeeded, exhausted: counts.exhausted },
  }
}

export function isTeacherProblemRejudgeComplete(counts: TeacherProblemRejudgeCounts) {
  return counts.succeeded + counts.exhausted === counts.pending + counts.leased + counts.retry + counts.succeeded + counts.exhausted
}

export async function requestTeacherProblemRejudge(testId: string, problemId: string, targetVersion: string, reason: string): Promise<TeacherProblemRejudgeReceipt> {
  const trimmedReason = reason.trim()
  if (!testId.trim() || !problemId.trim() || !targetVersion.trim() || !trimmedReason || trimmedReason.length > 500) {
    throw new ApiError('Choose a test and problem, and enter a rejudge reason of 1–500 characters.', 422, 'VALIDATION')
  }
  const row = object(await apiPost(`/teacher/tests/${encodeURIComponent(testId)}/problems/${encodeURIComponent(problemId)}/rejudge`, { targetVersion, reason: trimmedReason }))
  if (row.testId !== testId || row.problemId !== problemId || row.targetVersion !== targetVersion || !nonnegativeCount(row.queued)) {
    throw new ApiError('The service returned an unsupported batch rejudge receipt.', 502, 'INVALID_RESPONSE')
  }
  return { testId, problemId, targetVersion, queued: row.queued }
}

export async function loadTeacherProblemRejudgeProgress(input: { testId: string; problemId: string; targetVersion: string }, signal?: AbortSignal): Promise<TeacherProblemRejudgeProgress> {
  const query = new URLSearchParams({ targetVersion: input.targetVersion })
  const value = await apiGet(`/teacher/tests/${encodeURIComponent(input.testId)}/problems/${encodeURIComponent(input.problemId)}/rejudge?${query}`, signal)
  return parseTeacherProblemRejudgeProgress(value, input)
}

function delayRejudgePoll(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (signal.aborted) { reject(new DOMException('Aborted', 'AbortError')); return }
    const timer = setTimeout(() => { signal.removeEventListener('abort', abort); resolve() }, ms)
    function abort() { clearTimeout(timer); signal.removeEventListener('abort', abort); reject(new DOMException('Aborted', 'AbortError')) }
    signal.addEventListener('abort', abort, { once: true })
  })
}

export async function pollTeacherProblemRejudgeProgress(
  input: { testId: string; problemId: string; targetVersion: string },
  onProgress: (progress: TeacherProblemRejudgeProgress) => void,
  options: { signal: AbortSignal; intervalMs?: number; minimumJobCount?: number },
): Promise<TeacherProblemRejudgeProgress> {
  const interval = options.intervalMs ?? 1200
  const minimumJobCount = options.minimumJobCount ?? 0
  if (!Number.isFinite(interval) || interval < 0 || !nonnegativeCount(minimumJobCount)) throw new RangeError('The rejudge polling options are invalid.')
  while (!options.signal.aborted) {
    const progress = await loadTeacherProblemRejudgeProgress(input, options.signal)
    onProgress(progress)
    const total = Object.values(progress.counts).reduce((sum, count) => sum + count, 0)
    if (isTeacherProblemRejudgeComplete(progress.counts) && total >= minimumJobCount) return progress
    await delayRejudgePoll(interval, options.signal)
  }
  throw new DOMException('Aborted', 'AbortError')
}

export function teacherProblemRejudgeErrorMessage(error: unknown) {
  if (!(error instanceof ApiError)) return 'The problem rejudge request could not be completed. Try again.'
  if (error.status === 0) return 'The service could not be reached. Check your connection and try again.'
  if (error.status === 401) return 'Your Teacher session has expired. Sign in again before rejudging.'
  if (error.status === 403) return 'Only the Teacher who owns this test can rejudge its submissions.'
  if (error.status === 404) return 'The test, problem, or verified published version is unavailable to your account.'
  if (error.status === 409) return 'The test or rejudge state changed. Refresh the submissions page and review the request before retrying.'
  if (error.status === 503) return 'Execution is currently unavailable, so the rejudge was not started.'
  if (error.code === 'VALIDATION') return error.message
  return 'The problem rejudge request could not be completed. Try again.'
}

export type TeacherDraftRecord = { studentId: string; problemId: string; language: string; source: string; savedAt: string }
export function parseTeacherDraft(value: unknown): TeacherDraftRecord {
  const row = object(value)
  return { studentId: string(row.studentId), problemId: string(row.problemId), language: string(row.language), source: string(row.source), savedAt: string(row.savedAt) }
}
export type TeacherStanding = { rank: number; studentId: string; total: number }
export type TeacherStandingsPage = { enabled: boolean; releasedAt: string | null; items: TeacherStanding[]; nextCursor: string | null }
export function parseTeacherStandings(value: unknown): TeacherStandingsPage {
  const row = object(value)
  if (typeof row.enabled !== 'boolean' || (row.releasedAt !== null && typeof row.releasedAt !== 'string') || !Array.isArray(row.items) || (row.nextCursor !== null && typeof row.nextCursor !== 'string')) throw new Error('The standings response is unsupported.')
  const items = row.items.map((item) => { const entry = object(item); if (typeof entry.rank !== 'number' || !Number.isSafeInteger(entry.rank) || entry.rank < 1) throw new Error('The standings response is unsupported.'); return { rank: entry.rank, studentId: string(entry.studentId), total: nullableNumber(entry.total) ?? (() => { throw new Error('The standings response is unsupported.') })() } })
  return { enabled: row.enabled, releasedAt: row.releasedAt as string | null, items, nextCursor: row.nextCursor as string | null }
}
export type TeacherAnalytics = { problemId: string; acceptanceRate: number; averageScore: number; scoreDistribution: Array<{ score: number; count: number }>; verdictCounts: Array<{ verdict: string; count: number }> }
export function parseTeacherAnalytics(value: unknown): TeacherAnalytics[] {
  const row = object(value); if (!Array.isArray(row.items)) throw new Error('The analytics response is unsupported.')
  return row.items.map((item): TeacherAnalytics => { const entry = object(item); if (typeof entry.problemId !== 'string' || typeof entry.acceptanceRate !== 'number' || !Number.isFinite(entry.acceptanceRate) || typeof entry.averageScore !== 'number' || !Number.isFinite(entry.averageScore)) throw new Error('The analytics response is unsupported.'); if (!Array.isArray(entry.scoreDistribution) || !Array.isArray(entry.verdictCounts)) throw new Error('The analytics response is unsupported.'); const scoreDistribution = entry.scoreDistribution.map((raw) => { const pair = object(raw); if (typeof pair.score !== 'number' || !Number.isFinite(pair.score) || typeof pair.count !== 'number' || !Number.isSafeInteger(pair.count) || pair.count < 0) throw new Error('The analytics response is unsupported.'); return { score: pair.score, count: pair.count } }); const verdictCounts = entry.verdictCounts.map((raw) => { const pair = object(raw); if (typeof pair.verdict !== 'string' || typeof pair.count !== 'number' || !Number.isSafeInteger(pair.count) || pair.count < 0) throw new Error('The analytics response is unsupported.'); return { verdict: pair.verdict, count: pair.count } }); return { problemId: entry.problemId, acceptanceRate: entry.acceptanceRate, averageScore: entry.averageScore, scoreDistribution, verdictCounts } })
}
export async function loadTeacherDrafts(testId: string, query: { cursor?: string; studentId?: string; problemId?: string }, signal: AbortSignal) { const params = new URLSearchParams({ limit: '25' }); for (const key of ['cursor', 'studentId', 'problemId'] as const) if (query[key]) params.set(key, query[key] as string); const page = parsePage(await apiGet(`/teacher/tests/${encodeURIComponent(testId)}/drafts?${params}`, signal), parseTeacherDraft); return page }
export async function loadTeacherStandings(testId: string, cursor: string, signal: AbortSignal) { const params = new URLSearchParams({ limit: '25' }); if (cursor) params.set('cursor', cursor); return parseTeacherStandings(await apiGet(`/teacher/tests/${encodeURIComponent(testId)}/standings?${params}`, signal)) }
export async function loadTeacherAnalytics(testId: string, problemId: string, signal: AbortSignal) { const params = problemId ? `?problemId=${encodeURIComponent(problemId)}` : ''; return parseTeacherAnalytics(await apiGet(`/teacher/tests/${encodeURIComponent(testId)}/analytics${params}`, signal)) }

export async function loadTeacherProblemTitles(problemIds: string[], signal: AbortSignal) {
  const entries = await Promise.all(problemIds.map(async (problemId) => {
    try {
      const row = object(await apiGet(`/problems/${encodeURIComponent(problemId)}`, signal))
      return [problemId, typeof row.title === 'string' && row.title.trim() ? row.title.trim() : ''] as const
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') throw error
      return [problemId, ''] as const
    }
  }))
  return Object.fromEntries(entries)
}

export type TeacherSubmissionDetail = {
  id: string; student: string; problemId: string; source: string; score: number | null; submittedAt: string
  publishedVersionId: string
  language: string; state: string; verdict: string | null; gradeRevision: number; gradeScore: number | null; feedback: string
  rejudge: { id: string; state: string; verdict: string | null } | null
  ai: { state: string; mock: boolean; model: string | null; assessment: string | null; score: number | null; confidence: number | null; reasoning: string | null; quality: string | null; time: string | null; space: string | null; issues: string[]; review: boolean } | null
}

export type TeacherCase = { id: string; visibility: 'public' | 'hidden'; input: string; expected: string; weight: number; edge: boolean; maxSize: boolean }
export function parseTeacherCasePage(value: unknown) {
  const row = object(value)
  if (typeof row.version !== 'number' || !Number.isSafeInteger(row.version) || !Array.isArray(row.items)) throw new Error('The problem-case response is unsupported.')
  if (row.nextCursor != null && typeof row.nextCursor !== 'string') throw new Error('The case cursor is unsupported.')
  return { nextCursor: typeof row.nextCursor === 'string' ? row.nextCursor : null, version: row.version, items: row.items.map((value): TeacherCase => {
    const item = object(value)
    if ((item.visibility !== 'public' && item.visibility !== 'hidden') || typeof item.weight !== 'number' || typeof item.edge !== 'boolean' || typeof item.maxSize !== 'boolean') throw new Error('A problem-case record is unsupported.')
    return { id: string(item.id), visibility: item.visibility, input: string(item.input), expected: string(item.expected), weight: item.weight, edge: item.edge, maxSize: item.maxSize }
  }) }
}
export function parseTeacherSubmissionDetail(value: unknown): TeacherSubmissionDetail {
  const row = object(value), choice = object(row.choice), language = object(choice.language), job = object(row.job)
  const grades = Array.isArray(row.grades) ? row.grades : []
  const latest = grades.length ? object(grades[0]) : null
  if (latest && (typeof latest.revision !== 'number' || !Number.isSafeInteger(latest.revision))) throw new Error('The staff grade revision is unsupported.')
  let rejudge: TeacherSubmissionDetail['rejudge'] = null
  if (row.rejudge !== null && row.rejudge !== undefined) {
    const value = object(row.rejudge)
    rejudge = { id: string(value.id), state: string(value.state), verdict: nullableString(value.verdict) }
  }
  let ai: TeacherSubmissionDetail['ai'] = null
  if (row.ai !== null && row.ai !== undefined) {
    const value = object(row.ai)
    const result = value.result === null || value.result === undefined ? null : object(value.result)
    const issues = result?.issues === undefined ? [] : result.issues
    if (!Array.isArray(issues) || !issues.every((item) => typeof item === 'string')) throw new Error('The staff AI assessment response is unsupported.')
    if (value.mock !== undefined && typeof value.mock !== 'boolean') throw new Error('The staff AI assessment response is unsupported.')
    ai = {
      state: string(value.state), mock: value.mock === true,
      model: value.model === null || value.model === undefined ? null : string(value.model),
      assessment: result && typeof result.assessment === 'string' ? result.assessment : null,
      score: result && typeof result.score === 'number' && Number.isFinite(result.score) ? result.score : null,
      confidence: result && typeof result.confidence === 'number' && Number.isFinite(result.confidence) ? result.confidence : null,
      reasoning: result && typeof result.reasoning === 'string' ? result.reasoning : null,
      quality: result && typeof result.quality === 'string' ? result.quality : null,
      time: result && typeof result.time === 'string' ? result.time : null,
      space: result && typeof result.space === 'string' ? result.space : null,
      issues: issues as string[], review: value.review === true,
    }
  }
  return {
    id: string(row.id), student: string(row.student), problemId: string(row.bank), source: string(row.source),
    publishedVersionId: string(row.publishedVersionId),
    score: nullableNumber(row.score), submittedAt: string(row.submitted_at), language: string(language.code),
    state: string(job.state), verdict: nullableString(job.verdict), gradeRevision: latest ? latest.revision as number : 0,
    gradeScore: latest ? nullableNumber(latest.score) : null, feedback: latest && typeof latest.feedback === 'string' ? latest.feedback : '', rejudge, ai,
  }
}
