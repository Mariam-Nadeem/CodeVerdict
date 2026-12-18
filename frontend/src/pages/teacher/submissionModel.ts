export const submissionStates = ['queued', 'running', 'finished'] as const
export const submissionVerdicts = [
  'Accepted',
  'Wrong Answer',
  'Compilation Error',
  'Runtime Error',
  'Time Limit Exceeded',
  'Memory Limit Exceeded',
  'Output Limit Exceeded',
  'Internal Error',
] as const

export type SubmissionState = (typeof submissionStates)[number]
export type SubmissionVerdict = (typeof submissionVerdicts)[number]
export type SubmissionSummary = {
  id: string
  student: string
  problem: string
  status: SubmissionState
  verdict: SubmissionVerdict | null
  score: number | null
  flags: string[]
}

export type SubmissionFilters = {
  query: string
  status: 'all' | SubmissionState
  verdict: 'all' | SubmissionVerdict
  reviewFlags: 'all' | 'withFlags' | 'withoutFlags'
}

export function filterSubmissions(submissions: SubmissionSummary[], filters: SubmissionFilters) {
  const query = filters.query.trim().toLocaleLowerCase()
  return submissions.filter((submission) => {
    const matchesQuery = !query
      || submission.student.toLocaleLowerCase().includes(query)
      || submission.problem.toLocaleLowerCase().includes(query)
    const matchesStatus = filters.status === 'all' || submission.status === filters.status
    const matchesVerdict = filters.verdict === 'all' || submission.verdict === filters.verdict
    const matchesFlags = filters.reviewFlags === 'all'
      || (filters.reviewFlags === 'withFlags' ? submission.flags.length > 0 : submission.flags.length === 0)
    return matchesQuery && matchesStatus && matchesVerdict && matchesFlags
  })
}
