export const starterLanguages = ['Python', 'C++', 'JavaScript'] as const
export const problemComparisons = ['trimTrailing', 'exact', 'tokens', 'float'] as const

export type ProblemEvaluationDraft = {
  timeMs: string
  memoryMiB: string
  marks: string
  markingNotes: string
  comparison: (typeof problemComparisons)[number]
  countPublic: '' | 'yes' | 'no'
  stopOnFailure: '' | 'yes' | 'no'
  executionPercent: string
  aiPercent: string
  absTol?: string
  relTol?: string
}

export type ProblemStarterDraft = Record<(typeof starterLanguages)[number], string>

export const emptyProblemEvaluationDraft: ProblemEvaluationDraft = {
  timeMs: '',
  memoryMiB: '',
  marks: '',
  markingNotes: '',
  comparison: 'trimTrailing',
  countPublic: '',
  stopOnFailure: '',
  executionPercent: '',
  aiPercent: '',
}

export const emptyProblemStarterDraft: ProblemStarterDraft = {
  Python: '',
  'C++': '',
  JavaScript: '',
}

export function doJudgeWeightsSumTo100(executionPercent: string, aiPercent: string) {
  if (!executionPercent || !aiPercent) return false
  const execution = Number(executionPercent)
  const ai = Number(aiPercent)
  return Number.isFinite(execution)
    && Number.isFinite(ai)
    && execution >= 0 && execution <= 100
    && ai >= 0 && ai <= 100
    && execution + ai === 100
}
