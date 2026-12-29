function object(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) throw new Error('The service returned an unsupported response.')
  return value as Record<string, unknown>
}

function string(value: unknown, nullable = false): string | null {
  if (nullable && value === null) return null
  if (typeof value !== 'string') throw new Error('The service returned an unsupported response.')
  return value
}

function positiveOrZero(value: unknown): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0) throw new Error('The service returned an unsupported response.')
  return value
}

export type Paged<T> = { items: T[]; nextCursor: string | null }
export type ManagedAccount = { id: string; role: 'Teacher' | 'Student'; state: string; version: number; name: string | null; email: string }
export type PlatformSettings = { version: number; enabledLanguages: string[]; maxTimeMs: number; maxMemoryMiB: number; aiEnabled: boolean; emailOptions: { welcome?: boolean } }

export function parsePaged<T>(value: unknown, parse: (row: unknown) => T): Paged<T> {
  const body = object(value)
  if (!Array.isArray(body.items)) throw new Error('The service returned an unsupported list response.')
  return { items: body.items.map(parse), nextCursor: string(body.nextCursor, true) }
}

export function parseManagedAccount(value: unknown): ManagedAccount {
  const row = object(value)
  if (row.role !== 'Teacher' && row.role !== 'Student') throw new Error('The service returned an unsupported account role.')
  if (typeof row.version !== 'number' || !Number.isSafeInteger(row.version) || row.version < 1) throw new Error('The service returned an unsupported account version.')
  return { id: string(row.id)!, role: row.role, state: string(row.state)!, version: row.version, name: string(row.name, true), email: string(row.email)! }
}

export function parsePlatformSettings(value: unknown): PlatformSettings {
  const row = object(value)
  const emailOptions = object(row.emailOptions)
  if (!Array.isArray(row.enabledLanguages) || !row.enabledLanguages.every((x) => typeof x === 'string') || typeof row.aiEnabled !== 'boolean') throw new Error('The service returned unsupported policy fields.')
  if (emailOptions.welcome !== undefined && typeof emailOptions.welcome !== 'boolean') throw new Error('The service returned unsupported email options.')
  return {
    version: positiveOrZero(row.version),
    enabledLanguages: row.enabledLanguages as string[],
    maxTimeMs: positiveOrZero(row.maxTimeMs),
    maxMemoryMiB: positiveOrZero(row.maxMemoryMiB),
    aiEnabled: row.aiEnabled,
    emailOptions: emailOptions.welcome === undefined ? {} : { welcome: emailOptions.welcome as boolean },
  }
}

export type ManagedProblem = { id: string; owner: string; version: number; status: string; title: string; tags: string[]; difficulty: string }
export function parseManagedProblem(value: unknown): ManagedProblem {
  const row = object(value)
  if (!Array.isArray(row.tags) || !row.tags.every((x) => typeof x === 'string')) throw new Error('The service returned an unsupported problem summary.')
  return { id: string(row.id)!, owner: string(row.owner)!, version: positiveOrZero(row.version), status: string(row.status)!, title: string(row.title)!, tags: row.tags as string[], difficulty: string(row.difficulty)! }
}

export type AuditEntry = { id: string; actor: string; action: string; targetKind: string; targetId: string; createdAt: string; outcome: string }
export function parseAuditEntry(value: unknown): AuditEntry {
  const row = object(value)
  return { id: string(row.id)!, actor: string(row.actor)!, action: string(row.action)!, targetKind: string(row.target_kind)!, targetId: string(row.target_id)!, createdAt: string(row.created_at)!, outcome: string(row.outcome)! }
}

export type MailRecord = { id: string; type: string; status: string; attempts: number; createdAt: string }
export function parseMailRecord(value: unknown): MailRecord {
  const row = object(value)
  // The mounted Admin mail route projects its timestamp as `time` (the
  // contract's delivery record timestamp), while older fixtures used the
  // database-style `created_at` spelling. Accept the documented response and
  // retain the legacy spelling for compatibility with existing fixtures.
  const timestamp = row.time ?? row.created_at
  return { id: string(row.id)!, type: string(row.type)!, status: string(row.status)!, attempts: positiveOrZero(row.attempts), createdAt: string(timestamp)! }
}

export type AdminTestSummary = { id: string; owner: string; title: string; opensAt: string; closesAt: string; status: 'draft' | 'published' | 'resultsReleased' }
export function parseAdminTest(value: unknown): AdminTestSummary {
  const row = object(value)
  if (row.status !== 'draft' && row.status !== 'published' && row.status !== 'resultsReleased') throw new Error('The service returned an unsupported test lifecycle state.')
  return { id: string(row.id)!, owner: string(row.owner)!, title: string(row.title)!, opensAt: string(row.opensAt)!, closesAt: string(row.closesAt)!, status: row.status }
}

export type AdminSubmissionSummary = { id: string; owner: string; testId: string; studentId: string; problemId: string; submittedAt: string; score: number | null; state: string; verdict: string | null }
export function parseAdminSubmission(value: unknown): AdminSubmissionSummary {
  const row = object(value)
  if (row.score !== null && (typeof row.score !== 'number' || !Number.isFinite(row.score))) throw new Error('The service returned an unsupported submission score.')
  return { id: string(row.id)!, owner: string(row.owner)!, testId: string(row.testId)!, studentId: string(row.studentId)!, problemId: string(row.problemId)!, submittedAt: string(row.submittedAt)!, score: row.score as number | null, state: string(row.state)!, verdict: row.verdict === null ? null : string(row.verdict) }
}
