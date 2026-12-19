export type StudentTestSummary = {
  id: string
  title: string
  opensAt: string
  closesAt: string
  durationSeconds: number
  joinRequired: boolean
  passwordRequired: boolean
}

export type StudentTestList = { items: StudentTestSummary[]; nextCursor: string | null }

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function parseStudentTest(value: unknown): StudentTestSummary {
  if (!isRecord(value)
    || typeof value.id !== 'string'
    || typeof value.title !== 'string'
    || typeof value.opensAt !== 'string'
    || typeof value.closesAt !== 'string'
    || typeof value.durationSeconds !== 'number'
    || !Number.isSafeInteger(value.durationSeconds)
    || value.durationSeconds <= 0
    || !Number.isFinite(Date.parse(value.opensAt))
    || !Number.isFinite(Date.parse(value.closesAt))
    || typeof value.joinRequired !== 'boolean'
    || typeof value.passwordRequired !== 'boolean') {
    throw new Error('A test summary did not match the documented student test fields.')
  }
  return {
    id: value.id,
    title: value.title,
    opensAt: value.opensAt,
    closesAt: value.closesAt,
    durationSeconds: value.durationSeconds,
    joinRequired: value.joinRequired,
    passwordRequired: value.passwordRequired,
  }
}

export function parseStudentTestList(value: unknown): StudentTestList {
  if (!isRecord(value) || !Array.isArray(value.items)) {
    throw new Error('The test list did not match the documented paginated response.')
  }
  const nextCursor = value.nextCursor
  if (nextCursor !== null && typeof nextCursor !== 'string') {
    throw new Error('The test list cursor is invalid.')
  }
  return { items: value.items.map(parseStudentTest), nextCursor }
}

export function filterStudentTests(tests: StudentTestSummary[], query: string) {
  const normalized = query.trim().toLocaleLowerCase()
  return tests.filter((test) => test.title.toLocaleLowerCase().includes(normalized))
}
