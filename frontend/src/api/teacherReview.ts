import { apiGet } from './client.ts'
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

export type TeacherSubmissionDetail = {
  id: string; student: string; problemId: string; source: string; score: number | null; submittedAt: string
  language: string; state: string; verdict: string | null; gradeRevision: number; gradeScore: number | null; feedback: string
  rejudge: { id: string; state: string; verdict: string | null } | null
  ai: { state: string; mock: boolean; model: string | null; assessment: string | null; score: number | null; confidence: number | null; reasoning: string | null; quality: string | null; time: string | null; space: string | null; issues: string[]; review: boolean } | null
}

export type TeacherCase = { id: string; visibility: 'public' | 'hidden'; input: string; expected: string; weight: number; edge: boolean; maxSize: boolean }
export function parseTeacherCasePage(value: unknown) {
  const row = object(value)
  if (typeof row.version !== 'number' || !Number.isSafeInteger(row.version) || !Array.isArray(row.items)) throw new Error('The problem-case response is unsupported.')
  return { version: row.version, items: row.items.map((value): TeacherCase => {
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
    score: nullableNumber(row.score), submittedAt: string(row.submitted_at), language: string(language.code),
    state: string(job.state), verdict: nullableString(job.verdict), gradeRevision: latest ? latest.revision as number : 0,
    gradeScore: latest ? nullableNumber(latest.score) : null, feedback: latest && typeof latest.feedback === 'string' ? latest.feedback : '', rejudge, ai,
  }
}
