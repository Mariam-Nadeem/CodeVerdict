import { ApiError, apiGet, apiPost, apiPostWithHeaders, apiPut } from './client.ts'
import { parseStudentDraft, parseStudentProblem, parseStudentResults, parseStudentRunResult, parseStudentSubmission, parseStudentSubmissionPage, parseStudentTestDetail, type StudentDraft, type StudentProblem, type StudentResults, type StudentRunResult, type StudentSubmission, type StudentSubmissionPage, type StudentTestDetail } from './studentContracts.ts'
import { parseStudentTestList, type StudentTestList } from './studentTestContract.ts'

export const STUDENT_DRAFT_DEBOUNCE_MS = 2000

export function validateStudentJoin(accessCode: string, password: string) {
  const normalizedAccessCode = accessCode.trim()
  if (!normalizedAccessCode) return 'Enter an access code.'
  if (normalizedAccessCode.length > 64 || normalizedAccessCode.includes('\0') || /[\uD800-\uDFFF]/u.test(normalizedAccessCode)) return 'Access codes must be 64 characters or fewer and contain valid text.'
  if (password && !password.trim()) return 'Enter a password with at least one non-whitespace character, or leave it blank if the test does not require one.'
  if (password.length > 128 || password.includes('\0')) return 'Passwords must be 128 characters or fewer and cannot contain a null character.'
  return null
}

export function createSingleFlightLock() {
  let locked = false
  return {
    acquire() {
      if (locked) return false
      locked = true
      return true
    },
    release() { locked = false },
  }
}

export function canStartStudentTest(status: string, code?: string, remainingSeconds?: number | null) {
  return status === 'loaded' && remainingSeconds !== 0 || status === 'error' && code === 'START_REQUIRED'
}

export function canShowStudentEditor(testStatus: string, problemStatus: string) {
  return testStatus === 'loaded' && problemStatus === 'loaded'
}

export function historyRestoreDelta(previousIndex: number, nextIndex: number) {
  return Number.isSafeInteger(previousIndex) && Number.isSafeInteger(nextIndex) ? previousIndex - nextIndex : null
}

export async function loadStudentTestList(cursor = '', signal?: AbortSignal): Promise<StudentTestList> {
  const query = new URLSearchParams({ limit: '25' })
  if (cursor) query.set('cursor', cursor)
  return parseStudentTestList(await apiGet(`/tests?${query}`, signal))
}

export type StudentJoinResult = { testId: string; membership: true }

export async function joinStudentTest(accessCode: string, password: string): Promise<StudentJoinResult> {
  const normalizedAccessCode = accessCode.trim()
  const invalid = validateStudentJoin(normalizedAccessCode, password)
  if (invalid) throw new ApiError(invalid, 422, 'VALIDATION')
  const body = password ? { accessCode: normalizedAccessCode, password } : { accessCode: normalizedAccessCode }
  const value: unknown = await apiPost('/tests/join', body)
  if (!isRecord(value) || typeof value.testId !== 'string' || value.membership !== true) {
    throw new ApiError('The service returned an unsupported join response.', 502, 'INVALID_RESPONSE')
  }
  return { testId: value.testId, membership: true }
}

export type StudentStartReceipt = { serverNow: string; startedAt: string; deadline: string }

export async function startStudentTest(testId: string): Promise<StudentStartReceipt> {
  const value: unknown = await apiPost(`/tests/${encodeURIComponent(testId)}/start`, {})
  if (!isRecord(value) || !isTimestamp(value.serverNow) || !isTimestamp(value.startedAt) || !isTimestamp(value.deadline)) {
    throw new ApiError('The service returned an unsupported test start response.', 502, 'INVALID_RESPONSE')
  }
  return { serverNow: value.serverNow, startedAt: value.startedAt, deadline: value.deadline }
}

export const loadStudentTestDetail = async (testId: string, signal?: AbortSignal): Promise<StudentTestDetail> => parseStudentTestDetail(await apiGet(`/tests/${encodeURIComponent(testId)}`, signal))
export const loadStudentProblem = async (testId: string, problemId: string, signal?: AbortSignal): Promise<StudentProblem> => parseStudentProblem(await apiGet(`/tests/${encodeURIComponent(testId)}/problems/${encodeURIComponent(problemId)}`, signal))
export const loadStudentDraft = async (testId: string, problemId: string, language: string, signal?: AbortSignal): Promise<StudentDraft> => parseStudentDraft(await apiGet(`/tests/${encodeURIComponent(testId)}/drafts/${encodeURIComponent(problemId)}/${encodeURIComponent(language)}`, signal))
export const saveStudentDraft = async (testId: string, problemId: string, language: string, draft: { revision: number; source: string }): Promise<{ revision: number; savedAt: string }> => {
  const value: unknown = await apiPut(`/tests/${encodeURIComponent(testId)}/drafts/${encodeURIComponent(problemId)}/${encodeURIComponent(language)}`, draft)
  if (!isRecord(value) || !Number.isSafeInteger(value.revision) || Number(value.revision) < 1 || !isTimestamp(value.savedAt)) {
    throw new ApiError('The service returned an unsupported draft revision.', 502, 'INVALID_RESPONSE')
  }
  return { revision: Number(value.revision), savedAt: value.savedAt }
}

export const loadStudentSubmissionPage = async (testId: string, cursor = '', signal?: AbortSignal): Promise<StudentSubmissionPage> => {
  const query = new URLSearchParams({ limit: '25' })
  if (cursor) query.set('cursor', cursor)
  return parseStudentSubmissionPage(await apiGet(`/tests/${encodeURIComponent(testId)}/submissions?${query}`, signal))
}
export const loadStudentSubmission = async (submissionId: string, signal?: AbortSignal): Promise<StudentSubmission> => parseStudentSubmission(await apiGet(`/submissions/${encodeURIComponent(submissionId)}`, signal))

function receiptId(value: unknown) {
  if (!isRecord(value) || typeof value.id !== 'string') throw new ApiError('The service returned an unsupported execution receipt.', 502, 'INVALID_RESPONSE')
  return value.id
}

export async function createStudentRun(input: { testId: string; problemId: string; language: string; source: string; customInput?: string }) {
  if (new TextEncoder().encode(input.source).length > 65536 || (input.customInput !== undefined && new TextEncoder().encode(input.customInput).length > 65536)) throw new ApiError('Source and custom input must each be 65,536 bytes or less.', 422, 'VALIDATION')
  const id = receiptId(await apiPost('/runs', input))
  return { id }
}

export async function createStudentSubmission(input: { testId: string; problemId: string; language: string; source: string }, idempotencyKey: string) {
  if (!idempotencyKey || idempotencyKey.length > 128) throw new ApiError('A valid submission request key is required.', 0, 'INVALID_REQUEST_KEY')
  if (new TextEncoder().encode(input.source).length > 65536) throw new ApiError('Source must be 65,536 bytes or less.', 422, 'VALIDATION')
  const id = receiptId(await apiPostWithHeaders('/submissions', input, { 'Idempotency-Key': idempotencyKey }))
  return { id }
}

export async function loadStudentRun(runId: string, signal?: AbortSignal): Promise<StudentRunResult> {
  return parseStudentRunResult(await apiGet(`/runs/${encodeURIComponent(runId)}`, signal))
}

export function newSubmissionIdempotencyKey() {
  if (!globalThis.crypto?.randomUUID) throw new ApiError('Secure submission keys are unavailable in this browser context.', 0, 'CRYPTO_UNAVAILABLE')
  return globalThis.crypto.randomUUID()
}

export async function loadStudentResults(testId: string, signal?: AbortSignal): Promise<StudentResults> {
  try {
    return parseStudentResults(await apiGet(`/tests/${encodeURIComponent(testId)}/results`, signal))
  } catch (error) {
    if (error instanceof ApiError && (error.status === 404 || error.code === 'GRADING_PENDING')) {
      throw new ApiError('Results are not available yet or have not been released for this test.', error.status, 'RESULTS_UNAVAILABLE')
    }
    throw error
  }
}

export function studentApiErrorMessage(error: unknown) {
  if (!(error instanceof ApiError)) return error instanceof Error ? error.message : 'The Student service request failed.'
  if (error.status === 0 || error.status === 503 && error.code !== 'EXECUTION_UNAVAILABLE') return 'The CodeVerdict service is unavailable. Try again later.'
  if (error.status === 401 || error.code === 'FORBIDDEN') return 'This request requires an active, authorized Student account.'
  if (error.code === 'CSRF') return 'The security check could not be verified. Refresh the page and try again.'
  if (error.code === 'JOIN_DENIED') return 'The access code or password is incorrect, expired, or unavailable.'
  if (error.code === 'RATE_LIMIT') return 'Too many join attempts were made. Wait before trying again.'
  if (error.code === 'OUTSIDE_WINDOW') return 'This test is outside its available time window.'
  if (error.code === 'EXPIRED') return 'This test session has expired. The server will not accept further work.'
  if (error.code === 'START_REQUIRED') return 'Start or resume this test before opening its active details.'
  if (error.status === 503) return 'This Student service capability is currently unavailable.'
  if (error.code === 'RESULTS_UNAVAILABLE') return error.message
  if (error.code === 'EXECUTION_UNAVAILABLE') return 'Code execution is not available in the backend yet.'
  if (error.status === 404) return 'This resource is unavailable to your account.'
  if (error.status === 409 && error.code === 'STALE') return 'The saved draft changed on the server. Reload the saved draft before continuing.'
  return error.message || 'The Student service request failed.'
}

export function studentRemoteErrorMessage(error: { status: string; message?: string; code?: string; httpStatus?: number }) {
  if (error.status === 'loading' || error.status === 'loaded') return ''
  if (error.code === 'FORBIDDEN' || error.httpStatus === 401) return 'This request requires an active, authorized Student account.'
  if (error.code === 'JOIN_DENIED') return 'The access code or password is incorrect, expired, or unavailable.'
  if (error.code === 'OUTSIDE_WINDOW') return 'This test is outside its available time window.'
  if (error.code === 'EXPIRED') return 'This test session has expired. The server will not accept further work.'
  if (error.code === 'START_REQUIRED') return 'Start or resume this test before opening its active details.'
  if (error.httpStatus === 404) return 'This resource is unavailable to your account.'
  if (error.code === 'CSRF') return 'The security check could not be verified. Refresh the page and try again.'
  if (error.httpStatus === 0 || error.httpStatus === 503) return 'The CodeVerdict service is unavailable. Try again later.'
  return error.message ?? 'The Student service request failed.'
}

export function remainingSecondsFromServerClock(deadline: string, serverNow: string, elapsedMs: number) {
  const deadlineMs = Date.parse(deadline)
  const serverNowMs = Date.parse(serverNow)
  if (!Number.isFinite(deadlineMs) || !Number.isFinite(serverNowMs)) return null
  return Math.max(0, Math.ceil((deadlineMs - serverNowMs - Math.max(0, elapsedMs)) / 1000))
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isTimestamp(value: unknown): value is string {
  return typeof value === 'string' && Number.isFinite(Date.parse(value))
}
