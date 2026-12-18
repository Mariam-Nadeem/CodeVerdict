function record(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) throw new Error('The service returned an unsupported student response.')
  return value as Record<string, unknown>
}

function string(value: unknown): string {
  if (typeof value !== 'string') throw new Error('The service returned an unsupported student response.')
  return value
}

function finiteNumber(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) throw new Error('The service returned an unsupported student response.')
  return value
}

function timestamp(value: unknown): string {
  const result = string(value)
  if (!Number.isFinite(Date.parse(result))) throw new Error('The service returned an unsupported student timestamp.')
  return result
}

export type StudentTestDetail = {
  id: string; title: string; serverNow: string; startedAt: string; deadline: string
  status: string; aiNotice: string; allowedLanguages: string[]; problems: { id: string; cap: number }[]
}

export function parseStudentTestDetail(value: unknown): StudentTestDetail {
  const row = record(value)
  if (!Array.isArray(row.allowedLanguages) || !row.allowedLanguages.every((item) => typeof item === 'string') || !Array.isArray(row.problems) || row.status !== 'active') throw new Error('The test details are not supported by this frontend.')
  return {
    id: string(row.id), title: string(row.title), serverNow: timestamp(row.serverNow),
    startedAt: timestamp(row.startedAt), deadline: timestamp(row.deadline), status: 'active',
    aiNotice: string(row.aiNotice), allowedLanguages: row.allowedLanguages,
    problems: row.problems.map((item) => { const problem = record(item); const cap = finiteNumber(problem.cap); if (!Number.isSafeInteger(cap)) throw new Error('The problem list is unsupported.'); return { id: string(problem.id), cap } }),
  }
}

export type StudentProblem = {
  title: string; statementMarkdown: string; inputFormat: string; outputFormat: string
  constraints: string; timeMs: number; memoryMiB: number; marks: number
  starters: Record<string, string>; examples: { input: string | null; expected: string | null }[]
}

export function parseStudentProblem(value: unknown): StudentProblem {
  const row = record(value)
  if (typeof row.starters !== 'object' || row.starters === null || Array.isArray(row.starters) || !Array.isArray(row.examples)) throw new Error('The problem response is unsupported.')
  const starters: Record<string, string> = {}
  for (const [language, source] of Object.entries(row.starters)) starters[language] = string(source)
  return {
    title: string(row.title), statementMarkdown: string(row.statementMarkdown), inputFormat: string(row.inputFormat),
    outputFormat: string(row.outputFormat), constraints: string(row.constraints),
    timeMs: finiteNumber(row.timeMs), memoryMiB: finiteNumber(row.memoryMiB), marks: finiteNumber(row.marks), starters,
    examples: row.examples.map((item) => { const example = record(item); if (!(example.input === null || typeof example.input === 'string') || !(example.expected === null || typeof example.expected === 'string')) throw new Error('The public examples are unsupported.'); return { input: example.input, expected: example.expected } }),
  }
}

export type StudentDraft = { source: string | null; revision: number; savedAt: string | null }
export function parseStudentDraft(value: unknown): StudentDraft {
  const row = record(value)
  if (!(row.source === null || typeof row.source === 'string') || typeof row.revision !== 'number' || !Number.isSafeInteger(row.revision) || row.revision < 0 || !(row.savedAt === null || typeof row.savedAt === 'string' && Number.isFinite(Date.parse(row.savedAt)))) throw new Error('The saved draft response is unsupported.')
  return { source: row.source, revision: row.revision, savedAt: row.savedAt }
}

export type StudentExecutionSummary = { total: number; passed: number; skipped: number; hiddenFailures: { failed: true; verdict: string }[] }
export type StudentSubmission = { id: string; problemId: string; submittedAt: string; language: string; status: string; verdict: string | null; execution?: StudentExecutionSummary }
export type StudentSubmissionPage = { items: StudentSubmission[]; nextCursor: string | null }
export function parseStudentSubmission(value: unknown): StudentSubmission {
  const row = record(value)
  if (!(row.verdict === null || typeof row.verdict === 'string')) throw new Error('The submission response is unsupported.')
  const result: StudentSubmission = { id: string(row.id), problemId: string(row.problemId), submittedAt: timestamp(row.submittedAt), language: string(row.language), status: string(row.status), verdict: row.verdict }
  if (row.execution !== undefined) {
    const execution = record(row.execution)
    if (!Array.isArray(execution.hiddenFailures)) throw new Error('The execution summary is unsupported.')
    const hiddenFailures = execution.hiddenFailures.map((value) => {
      const failure = record(value)
      if (failure.failed !== true) throw new Error('The hidden test summary is unsupported.')
      return { failed: true as const, verdict: string(failure.verdict) }
    })
    for (const key of ['total', 'passed', 'skipped'] as const) {
      if (typeof execution[key] !== 'number' || !Number.isSafeInteger(execution[key]) || execution[key] < 0) throw new Error('The execution summary is unsupported.')
    }
    result.execution = { total: execution.total as number, passed: execution.passed as number, skipped: execution.skipped as number, hiddenFailures }
  }
  return result
}

export type StudentRunResult = { id: string; status: 'queued' | 'running' | 'finished'; verdict: string | null; cases: { input: string; expected: string | null; actual: string | null; verdict: string | null; timeMs?: number; memoryKiB?: number }[] }
export function parseStudentRunResult(value: unknown): StudentRunResult {
  const row = record(value)
  if (row.status !== 'queued' && row.status !== 'running' && row.status !== 'finished' || !(row.verdict === null || typeof row.verdict === 'string') || !Array.isArray(row.cases)) throw new Error('The run response is unsupported.')
  const cases = row.cases.map((item) => {
    const c = record(item)
    if (!(c.expected === null || typeof c.expected === 'string') || !(c.actual === null || typeof c.actual === 'string') || !(c.verdict === null || typeof c.verdict === 'string')) throw new Error('The run case response is unsupported.')
    const result: StudentRunResult['cases'][number] = { input: string(c.input), expected: c.expected, actual: c.actual, verdict: c.verdict }
    if (c.timeMs !== undefined) result.timeMs = finiteNumber(c.timeMs)
    if (c.memoryKiB !== undefined) result.memoryKiB = finiteNumber(c.memoryKiB)
    return result
  })
  return { id: string(row.id), status: row.status, verdict: row.verdict, cases }
}
export function parseStudentSubmissionPage(value: unknown): StudentSubmissionPage {
  const row = record(value)
  if (!Array.isArray(row.items) || !(row.nextCursor === null || typeof row.nextCursor === 'string')) throw new Error('The submission list response is unsupported.')
  return { items: row.items.map(parseStudentSubmission), nextCursor: row.nextCursor as string | null }
}

export type StudentResults = { total: number; problems: { problemId: string; maximum: number; score: number; feedback: string }[] }
export function parseStudentResults(value: unknown): StudentResults {
  const row = record(value)
  if (!Array.isArray(row.problems)) throw new Error('The released results response is unsupported.')
  return { total: finiteNumber(row.total), problems: row.problems.map((item) => { const p = record(item); return { problemId: string(p.problemId), maximum: finiteNumber(p.maximum), score: finiteNumber(p.score), feedback: string(p.feedback) } }) }
}
