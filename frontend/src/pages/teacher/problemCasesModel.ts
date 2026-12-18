import { ApiError } from '../../api/client.ts'

export type ProblemCaseVisibility = 'public' | 'hidden' | ''

export type LocalCaseDraft = {
  visibility: ProblemCaseVisibility
  input: string
  expected: string
  weight: string
}

export type ProblemCaseTextField = 'input' | 'expected' | 'weight'

export type ProblemCaseEditPayload = { version: number; input: string; expected: string; weight: number }

export function parseCaseWeight(value: string): number | null {
  if (!value.trim()) return null
  const weight = Number(value)
  return Number.isFinite(weight) && weight >= 0 ? weight : null
}

export function buildProblemCaseEditPayload(version: number, input: string, expected: string, weightValue: string): ProblemCaseEditPayload | null {
  const weight = parseCaseWeight(weightValue)
  if (!Number.isSafeInteger(version) || version < 1 || weight === null) return null
  return { version, input, expected, weight }
}

export function parseProblemCaseMutationVersion(value: unknown, currentVersion: number): number {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) throw new Error('The service returned an unsupported case update response.')
  const result = value as Record<string, unknown>
  if (result.status !== 'draft' || typeof result.version !== 'number' || !Number.isSafeInteger(result.version) || result.version !== currentVersion + 1) {
    throw new Error('The service returned an unsupported case update version.')
  }
  return result.version
}

export function isStaleProblemCaseError(error: unknown): error is ApiError {
  return error instanceof ApiError && error.status === 409 && error.code === 'STALE'
}

export function updateCaseVisibility(draft: LocalCaseDraft, selectedValue: string): LocalCaseDraft {
  const visibility: ProblemCaseVisibility = selectedValue === 'public' || selectedValue === 'hidden' ? selectedValue : ''
  return { ...draft, visibility }
}

export function updateCaseDraftField(draft: LocalCaseDraft, field: ProblemCaseTextField, value: string): LocalCaseDraft {
  return { ...draft, [field]: value }
}
