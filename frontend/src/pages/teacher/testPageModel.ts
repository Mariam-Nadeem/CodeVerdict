export const testLifecycleStatuses = ['Draft', 'Published', 'Results released'] as const
export const testJoinModes = ['Assigned', 'Code', 'Both'] as const

export type TestLifecycleStatus = (typeof testLifecycleStatuses)[number]
export type TestJoinMode = (typeof testJoinModes)[number]
export type TestReleaseState = {
  resultsReleased: boolean
  standingsReleased: boolean
}

export type TeacherTestSummary = TestReleaseState & {
  id: string
  title: string
  status: TestLifecycleStatus
  joinMode: TestJoinMode
}

export type TestListFilters = {
  query: string
  status: 'all' | TestLifecycleStatus
  joinMode: 'all' | TestJoinMode
  release: 'all' | 'none' | 'results' | 'standings' | 'both'
}

export function matchesReleaseFilter(test: TestReleaseState, filter: TestListFilters['release']) {
  if (filter === 'all') return true
  if (filter === 'none') return !test.resultsReleased && !test.standingsReleased
  if (filter === 'results') return test.resultsReleased
  if (filter === 'standings') return test.standingsReleased
  return test.resultsReleased && test.standingsReleased
}

export function filterTeacherTests(tests: TeacherTestSummary[], filters: TestListFilters) {
  const query = filters.query.trim().toLocaleLowerCase()
  return tests.filter((test) =>
    test.title.toLocaleLowerCase().includes(query)
    && (filters.status === 'all' || test.status === filters.status)
    && (filters.joinMode === 'all' || test.joinMode === filters.joinMode)
    && matchesReleaseFilter(test, filters.release),
  )
}

export function eligibleTeacherTests<T extends { status: TestLifecycleStatus }>(tests: T[]) {
  return tests.filter((test) => test.status === 'Published' || test.status === 'Results released')
}

export function selectedEligibleTeacherTestId<T extends { id: string; status: TestLifecycleStatus }>(tests: T[], selectedId: string) {
  return eligibleTeacherTests(tests).some((test) => test.id === selectedId) ? selectedId : ''
}

export function isValidTestWindow(opensAt: string, closesAt: string) {
  if (!opensAt || !closesAt) return true
  const opens = new Date(opensAt).getTime()
  const closes = new Date(closesAt).getTime()
  return Number.isFinite(opens) && Number.isFinite(closes) && opens < closes
}

export function updateSubmissionCap(caps: Record<string, string>, problemId: string, value: string) {
  return { ...caps, [problemId]: value }
}
