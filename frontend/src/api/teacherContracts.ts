function object(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) throw new Error('The service returned an unsupported response.')
  return value as Record<string, unknown>
}

function text(value: unknown): string {
  if (typeof value !== 'string') throw new Error('The service returned an unsupported response.')
  return value
}

function count(value: unknown): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0) throw new Error('The service returned an unsupported response.')
  return value
}

export type Page<T> = { items: T[]; nextCursor: string | null }
export function parsePage<T>(value: unknown, parse: (item: unknown) => T): Page<T> {
  const row = object(value)
  if (!Array.isArray(row.items) || (row.nextCursor !== null && typeof row.nextCursor !== 'string')) throw new Error('The service returned an unsupported page response.')
  return { items: row.items.map(parse), nextCursor: row.nextCursor as string | null }
}

export type TeacherProblemSummary = { id: string; owner: string; version: number; status: 'draft' | 'archived'; title: string; tags: string[]; difficulty: string }
export function parseTeacherProblem(value: unknown): TeacherProblemSummary {
  const row = object(value)
  if (row.status !== 'draft' && row.status !== 'archived') throw new Error('The service returned an unsupported problem state.')
  if (!Array.isArray(row.tags) || !row.tags.every((tag) => typeof tag === 'string')) throw new Error('The service returned unsupported problem tags.')
  return { id: text(row.id), owner: text(row.owner), version: count(row.version), status: row.status, title: text(row.title), tags: row.tags as string[], difficulty: text(row.difficulty) }
}
export type TeacherProblemDetail = Omit<TeacherProblemSummary, 'status'> & { status: 'draft' | 'archived' | 'published' } & {
  statementMarkdown: string; inputFormat: string; outputFormat: string; constraints: string
  timeMs: number; memoryMiB: number; marks: number
  reference: { id: string; language: string; source: string } | null
  countPublic: boolean
  starters: Record<string, string>; markingNotes: string; comparison: { mode: 'exact' | 'tokens' | 'trimTrailing' | 'float'; absTol?: number; relTol?: number }
  stopOnFailure: boolean; executionPercent: number; aiPercent: number
}
export function parseTeacherProblemDetail(value: unknown): TeacherProblemDetail {
  const row = object(value)
  if (row.status !== 'draft' && row.status !== 'archived' && row.status !== 'published') throw new Error('The service returned an unsupported problem state.')
  if (!Array.isArray(row.tags) || !row.tags.every((tag) => typeof tag === 'string')) throw new Error('The service returned unsupported problem tags.')
  const status = row.status as 'draft' | 'archived' | 'published'
  const summary = { id: text(row.id), owner: text(row.owner), version: count(row.version), status, title: text(row.title), tags: row.tags as string[], difficulty: text(row.difficulty) }
  if (typeof row.statementMarkdown !== 'string' || typeof row.inputFormat !== 'string' || typeof row.outputFormat !== 'string' || typeof row.constraints !== 'string' || typeof row.timeMs !== 'number' || typeof row.memoryMiB !== 'number' || typeof row.marks !== 'number') throw new Error('The problem detail response is unsupported.')
  let reference: TeacherProblemDetail['reference'] = null
  if (row.reference !== null && row.reference !== undefined) {
    const item = object(row.reference)
    reference = { id: text(item.id), language: text(item.language), source: text(item.source) }
  }
  if (typeof row.countPublic !== 'boolean') throw new Error('The problem scoring response is unsupported.')
  const starters = object(row.starters), comparison = object(row.comparison)
  if (Object.entries(starters).some(([key, value]) => !['python', 'cpp', 'javascript'].includes(key) || typeof value !== 'string') || !['exact', 'tokens', 'trimTrailing', 'float'].includes(String(comparison.mode)) || typeof row.stopOnFailure !== 'boolean' || typeof row.executionPercent !== 'number' || typeof row.aiPercent !== 'number' || !Number.isFinite(row.executionPercent) || !Number.isFinite(row.aiPercent) || row.executionPercent < 0 || row.aiPercent < 0 || row.executionPercent + row.aiPercent !== 100) throw new Error('The problem evaluation configuration is unsupported.')
  if (comparison.mode === 'float' && (![comparison.absTol, comparison.relTol].every((value) => typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 1) || Number(comparison.absTol) + Number(comparison.relTol) === 0)) throw new Error('The problem tolerances are unsupported.')
  return { ...summary, starters: starters as Record<string, string>, markingNotes: text(row.markingNotes), comparison: comparison as TeacherProblemDetail['comparison'], stopOnFailure: row.stopOnFailure, executionPercent: row.executionPercent, aiPercent: row.aiPercent, statementMarkdown: row.statementMarkdown, inputFormat: row.inputFormat, outputFormat: row.outputFormat, constraints: row.constraints, timeMs: row.timeMs, memoryMiB: row.memoryMiB, marks: row.marks, reference, countPublic: row.countPublic }
}

export type TeacherTestRecord = {
  id: string; version: number; title: string; status: 'Draft' | 'Published' | 'Results released'; opensAt: string; closesAt: string
  joinMode: 'Assigned' | 'Code' | 'Both'; resultsReleased: boolean; standingsReleased: boolean
}
export function parseTeacherTestSummary(value: unknown): Omit<TeacherTestRecord, 'joinMode' | 'resultsReleased' | 'standingsReleased'> {
  const row = object(value)
  const statuses = { draft: 'Draft', published: 'Published', resultsReleased: 'Results released' } as const
  if (typeof row.status !== 'string' || !(row.status in statuses)) throw new Error('The service returned an unsupported test lifecycle state.')
  return { id: text(row.id), version: count(row.version), title: text(row.title), status: statuses[row.status as keyof typeof statuses], opensAt: text(row.opensAt), closesAt: text(row.closesAt) }
}

export function parseTeacherTestDetail(value: unknown): TeacherTestRecord {
  const row = object(value)
  const summary = parseTeacherTestSummary(row)
  const modes = { assigned: 'Assigned', code: 'Code', both: 'Both' } as const
  if (typeof row.joinMode !== 'string' || !(row.joinMode in modes) || typeof row.resultsReleased !== 'boolean' || typeof row.standingsReleased !== 'boolean') throw new Error('The service returned an unsupported test detail response.')
  return { ...summary, joinMode: modes[row.joinMode as keyof typeof modes], resultsReleased: row.resultsReleased, standingsReleased: row.standingsReleased }
}

export type TeacherTestConfiguration = TeacherTestRecord & {
  durationSeconds: number; scoring: string; selection: string; wrongPenalty: number | null
  standingsEnabled: boolean; allowAiFeedback: boolean; allowedLanguages: string[]
  problemVersionIds: string[]; submissionCaps: Record<string, number>; assignedStudentIds: string[]
  passwordRequired: boolean
  accessCode: string | null
}
export function parseTeacherTestConfiguration(value: unknown): TeacherTestConfiguration {
  const row = object(value)
  const summary = parseTeacherTestDetail(row)
  const stringArray = (candidate: unknown) => {
    if (!Array.isArray(candidate) || !candidate.every((item) => typeof item === 'string')) throw new Error('The test configuration contains unsupported IDs or languages.')
    return candidate as string[]
  }
  const caps = object(row.submissionCaps)
  const submissionCaps: Record<string, number> = {}
  for (const [id, cap] of Object.entries(caps)) submissionCaps[id] = count(cap)
  if (typeof row.durationSeconds !== 'number' || !Number.isSafeInteger(row.durationSeconds) || typeof row.scoring !== 'string' || typeof row.selection !== 'string' || !(row.wrongPenalty === null || typeof row.wrongPenalty === 'number') || typeof row.standingsEnabled !== 'boolean' || typeof row.allowAiFeedback !== 'boolean' || typeof row.passwordRequired !== 'boolean' || !(row.accessCode === null || typeof row.accessCode === 'string')) throw new Error('The test configuration response is unsupported.')
  return { ...summary, durationSeconds: row.durationSeconds, scoring: row.scoring, selection: row.selection, wrongPenalty: row.wrongPenalty as number | null, standingsEnabled: row.standingsEnabled, allowAiFeedback: row.allowAiFeedback, allowedLanguages: stringArray(row.allowedLanguages), problemVersionIds: stringArray(row.problemVersionIds), submissionCaps, assignedStudentIds: stringArray(row.assignedStudentIds), passwordRequired: row.passwordRequired, accessCode: row.accessCode }
}

export function parseTeacherTestPage(value: unknown) {
  return parsePage(value, parseTeacherTestSummary)
}
import { apiGet } from './client.ts'


export async function loadTeacherTestPage(path: string, signal: AbortSignal) {
  const page = parseTeacherTestPage(await apiGet<unknown>(path, signal))
  const items = await Promise.all(page.items.map(async (item) => parseTeacherTestDetail(await apiGet<unknown>(`/teacher/tests/${encodeURIComponent(item.id)}`, signal))))
  return { ...page, items }
}

export function isTeacherTestLifecycleEligible(status: TeacherTestRecord['status']) {
  return status === 'Published' || status === 'Results released'
}

export async function loadTeacherEligibleTests(signal: AbortSignal) {
  const items: TeacherTestRecord[] = []
  const seen = new Set<string>()
  let cursor = ''
  for (;;) {
    const params = new URLSearchParams({ limit: '25' })
    if (cursor) params.set('cursor', cursor)
    const page = await loadTeacherTestPage(`/teacher/tests?${params}`, signal)
    items.push(...page.items.filter((test) => isTeacherTestLifecycleEligible(test.status)))
    if (!page.nextCursor) return items
    if (seen.has(page.nextCursor)) throw new Error('The service returned a looping test cursor.')
    seen.add(page.nextCursor)
    cursor = page.nextCursor
  }
}
