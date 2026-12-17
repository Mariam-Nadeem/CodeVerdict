export type ProblemCaseVisibility = 'public' | 'hidden' | ''

export type LocalCaseDraft = {
  visibility: ProblemCaseVisibility
  input: string
  expected: string
  weight: string
}

export type ProblemCaseTextField = 'input' | 'expected' | 'weight'

export function updateCaseVisibility(draft: LocalCaseDraft, selectedValue: string): LocalCaseDraft {
  const visibility: ProblemCaseVisibility = selectedValue === 'public' || selectedValue === 'hidden' ? selectedValue : ''
  return { ...draft, visibility }
}

export function updateCaseDraftField(draft: LocalCaseDraft, field: ProblemCaseTextField, value: string): LocalCaseDraft {
  return { ...draft, [field]: value }
}
