export type PublishedProblemOption = { id: string; title: string }
export type PublishedProblemHandoff = {
  accountId: string
  problems: PublishedProblemOption[]
  selectedIds: string[]
}

export const publishedProblemHandoffKey = 'codeverdict:create-test:published-problems:v1'

type HandoffStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isVersionId(value: unknown): value is string {
  return typeof value === 'string'
    && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)
}

export function parsePublishedProblemOptions(value: unknown): PublishedProblemOption[] | null {
  if (!Array.isArray(value) || value.length === 0) return null
  const problems: PublishedProblemOption[] = []
  const ids = new Set<string>()

  for (const candidate of value) {
    if (!isRecord(candidate) || !isVersionId(candidate.id) || typeof candidate.title !== 'string' || !candidate.title.trim()) return null
    if (ids.has(candidate.id)) return null
    ids.add(candidate.id)
    problems.push({ id: candidate.id, title: candidate.title.trim() })
  }

  return problems
}

export function parsePublishedProblemNavigationState(value: unknown, accountId: string): PublishedProblemOption[] | null {
  if (
    !isRecord(value)
    || !accountId.trim()
    || accountId !== accountId.trim()
    || typeof value.originatingAccountId !== 'string'
    || !value.originatingAccountId.trim()
    || value.originatingAccountId !== value.originatingAccountId.trim()
    || value.originatingAccountId !== accountId
  ) return null
  return parsePublishedProblemOptions(value.publishedProblems)
}

export function readPublishedProblemHandoff(storage: HandoffStorage | null, accountId: string): PublishedProblemHandoff | null {
  if (!storage || !accountId.trim() || accountId !== accountId.trim()) return null
  let serialized: string | null
  try {
    serialized = storage.getItem(publishedProblemHandoffKey)
  } catch {
    return null
  }
  if (!serialized) return null

  try {
    const row: unknown = JSON.parse(serialized)
    if (!isRecord(row) || row.schemaVersion !== 1 || row.accountId !== accountId) {
      storage.removeItem(publishedProblemHandoffKey)
      return null
    }
    const problems = parsePublishedProblemOptions(row.problems)
    const selectedIds = row.selectedIds
    if (!problems || !Array.isArray(selectedIds) || !selectedIds.every(isVersionId)) {
      storage.removeItem(publishedProblemHandoffKey)
      return null
    }
    const problemIds = new Set(problems.map((problem) => problem.id))
    if (new Set(selectedIds).size !== selectedIds.length || !selectedIds.every((id) => problemIds.has(id))) {
      storage.removeItem(publishedProblemHandoffKey)
      return null
    }
    return { accountId, problems, selectedIds: [...selectedIds] }
  } catch {
    try { storage.removeItem(publishedProblemHandoffKey) } catch { /* Storage may be unavailable. */ }
    return null
  }
}

export function writePublishedProblemHandoff(
  storage: HandoffStorage | null,
  accountId: string,
  problemsValue: unknown,
  selectedIds: string[],
): boolean {
  if (!storage || !accountId.trim() || accountId !== accountId.trim()) return false
  const problems = parsePublishedProblemOptions(problemsValue)
  const problemIds = new Set(problems?.map((problem) => problem.id) ?? [])
  if (!problems || !selectedIds.every(isVersionId) || new Set(selectedIds).size !== selectedIds.length || !selectedIds.every((id) => problemIds.has(id))) return false
  try {
    storage.setItem(publishedProblemHandoffKey, JSON.stringify({ schemaVersion: 1, accountId, problems, selectedIds }))
    return true
  } catch {
    return false
  }
}

export function getPublishedProblemHandoffStorage(): HandoffStorage | null {
  try {
    return typeof window === 'undefined' ? null : window.sessionStorage
  } catch {
    return null
  }
}
