export const problemDifficulties = ['Easy', 'Medium', 'Hard'] as const

export type ProblemDifficulty = '' | (typeof problemDifficulties)[number]

export type ProblemDetailsDraft = {
  title: string
  difficulty: ProblemDifficulty
  tags: string[]
  tagInput: string
  statementMarkdown: string
  inputFormat: string
  outputFormat: string
  constraints: string
}

export const emptyProblemDetailsDraft: ProblemDetailsDraft = {
  title: '',
  difficulty: '',
  tags: [],
  tagInput: '',
  statementMarkdown: '',
  inputFormat: '',
  outputFormat: '',
  constraints: '',
}

export const problemDetailsDraftKey = 'codeverdict:create-problem:details:v1'

type DraftStorage = Pick<Storage, 'getItem' | 'setItem'>

export function isProblemDifficulty(value: string): value is ProblemDifficulty {
  return value === '' || problemDifficulties.some((difficulty) => difficulty === value)
}

export function addProblemTag(tags: string[], input: string) {
  const tag = input.trim()
  if (!tag) return { tags, result: 'empty' as const }

  const alreadyAdded = tags.some((existingTag) => existingTag.toLowerCase() === tag.toLowerCase())
  if (alreadyAdded) return { tags, result: 'duplicate' as const }

  return { tags: [...tags, tag], result: 'added' as const }
}

export function removeProblemTag(tags: string[], index: number) {
  return tags.filter((_, tagIndex) => tagIndex !== index)
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function parseProblemDetailsDraft(value: unknown): ProblemDetailsDraft {
  if (!isRecord(value)) return { ...emptyProblemDetailsDraft, tags: [] }

  const tags = Array.isArray(value.tags)
    ? value.tags.filter((tag): tag is string => typeof tag === 'string')
    : []
  const difficulty = typeof value.difficulty === 'string' && isProblemDifficulty(value.difficulty)
    ? value.difficulty
    : ''

  return {
    title: typeof value.title === 'string' ? value.title : '',
    difficulty,
    tags,
    tagInput: typeof value.tagInput === 'string' ? value.tagInput : '',
    statementMarkdown: typeof value.statementMarkdown === 'string' ? value.statementMarkdown : '',
    inputFormat: typeof value.inputFormat === 'string' ? value.inputFormat : '',
    outputFormat: typeof value.outputFormat === 'string' ? value.outputFormat : '',
    constraints: typeof value.constraints === 'string' ? value.constraints : '',
  }
}

export function readProblemDetailsDraft(storage: DraftStorage): ProblemDetailsDraft {
  try {
    const serialized = storage.getItem(problemDetailsDraftKey)
    if (!serialized) return { ...emptyProblemDetailsDraft, tags: [] }
    return parseProblemDetailsDraft(JSON.parse(serialized) as unknown)
  } catch {
    return { ...emptyProblemDetailsDraft, tags: [] }
  }
}

export function writeProblemDetailsDraft(storage: DraftStorage, draft: ProblemDetailsDraft) {
  try {
    storage.setItem(problemDetailsDraftKey, JSON.stringify(draft))
    return true
  } catch {
    return false
  }
}
