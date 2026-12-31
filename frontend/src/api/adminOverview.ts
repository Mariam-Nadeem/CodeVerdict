import { ApiError, apiGetWithStatus } from './client.ts'

export type ServiceStatus = 'ok' | 'degraded' | 'disabled' | 'unavailable'
export type ComponentStatus = 'up' | 'down' | 'disabled'

export type ServiceHealth = {
  status: 'ok' | 'degraded' | 'unavailable'
  database: 'up' | 'down'
  queue: ComponentStatus
  runner: ComponentStatus
}

export type ServiceHealthSnapshot = { httpStatus: 200 | 503; health: ServiceHealth }

export type AdminOverviewSummary = {
  accountCount: number
  mailCount: number
  problemCount: number
  judgingStatus: ServiceStatus
}

export type QueueDiagnostics = {
  status: ComponentStatus
  queued: number
  running: number
  failed: number
  succeeded: number
  submissions: { queued: number; running: number; failed: number; succeeded: number }
}

export type WorkerDiagnostics = { expected: number; ready: number }
export type RunnerDiagnostics = { status: ComponentStatus; checkedAt: string | null }
export type JudgingDiagnostics = {
  status: ServiceStatus
  queue: QueueDiagnostics | null
  workers: WorkerDiagnostics | null
  runner: RunnerDiagnostics | null
}

function record(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error('The service returned an unsupported response.')
  }
  return value as Record<string, unknown>
}

function oneOf<T extends string>(value: unknown, choices: readonly T[], message: string): T {
  if (typeof value !== 'string' || !choices.includes(value as T)) throw new Error(message)
  return value as T
}

function count(value: unknown): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0) {
    throw new Error('The service returned an unsupported judging status response.')
  }
  return value
}

const serviceStatuses = ['ok', 'degraded', 'disabled', 'unavailable'] as const
const componentStatuses = ['up', 'down', 'disabled'] as const

function parseQueue(value: unknown): QueueDiagnostics {
  const row = record(value)
  const submissions = record(row.submissions)
  return {
    status: oneOf(row.status, componentStatuses, 'The service returned an unsupported judging status response.'),
    queued: count(row.queued),
    running: count(row.running),
    failed: count(row.failed),
    succeeded: count(row.succeeded),
    submissions: {
      queued: count(submissions.queued),
      running: count(submissions.running),
      failed: count(submissions.failed),
      succeeded: count(submissions.succeeded),
    },
  }
}

function parseWorkers(value: unknown): WorkerDiagnostics {
  const row = record(value)
  const expected = count(row.expected)
  const ready = count(row.ready)
  if (ready > expected) throw new Error('The service returned an unsupported judging status response.')
  return { expected, ready }
}

function isIsoTimestamp(value: unknown): value is string {
  if (typeof value !== 'string') return false
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d+)?(?:Z|([+-])(\d{2}):(\d{2}))$/)
  if (!match) return false
  const year = Number(match[1]), month = Number(match[2]), day = Number(match[3])
  const hour = Number(match[4]), minute = Number(match[5]), second = Number(match[6])
  const zoneHour = match[8] === undefined ? 0 : Number(match[8])
  const zoneMinute = match[9] === undefined ? 0 : Number(match[9])
  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
  const daysInMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
  return month >= 1 && month <= 12 && day >= 1 && day <= daysInMonth[month - 1]! && hour <= 23 && minute <= 59 && second <= 59 && zoneHour <= 23 && zoneMinute <= 59 && Number.isFinite(Date.parse(value))
}

function parseRunner(value: unknown): RunnerDiagnostics {
  const row = record(value)
  const checkedAt = row.checkedAt
  if (checkedAt !== null && !isIsoTimestamp(checkedAt)) {
    throw new Error('The service returned an unsupported judging status response.')
  }
  return {
    status: oneOf(row.status, componentStatuses, 'The service returned an unsupported judging status response.'),
    checkedAt,
  }
}

export function parseServiceHealth(value: unknown): ServiceHealth {
  const body = record(value)
  const status = oneOf(body.status, ['ok', 'degraded', 'unavailable'] as const, 'The service returned an unsupported health response.')
  const database = oneOf(body.database, ['up', 'down'] as const, 'The service returned an unsupported health response.')
  const queue = oneOf(body.queue, componentStatuses, 'The service returned an unsupported health response.')
  const runner = oneOf(body.runner, componentStatuses, 'The service returned an unsupported health response.')
  if ((queue === 'disabled') !== (runner === 'disabled')) throw new Error('The service returned contradictory health components.')
  const expectedStatus = database === 'down' ? 'unavailable' : queue === 'down' || runner === 'down' ? 'degraded' : 'ok'
  if (status !== expectedStatus) throw new Error('The service returned contradictory health diagnostics.')
  return { status, database, queue, runner }
}

export async function loadServiceHealth(_key: string, signal: AbortSignal): Promise<ServiceHealthSnapshot> {
  const response = await apiGetWithStatus<unknown>('/health', [503], signal)
  const health = parseServiceHealth(response.data)
  const expectedStatus = health.status === 'unavailable' ? 503 : 200
  if (response.status !== expectedStatus) throw new ApiError('The service returned contradictory health status and diagnostics.', 502, 'INVALID_RESPONSE')
  return { httpStatus: expectedStatus, health }
}

function aggregateCount(value: unknown): number {
  if (!Array.isArray(value)) throw new Error('The service returned an unsupported summary response.')
  return value.reduce((sum, row) => {
    const count = record(row)._count
    if (typeof count !== 'number' || !Number.isSafeInteger(count) || count < 0) {
      throw new Error('The service returned an unsupported summary response.')
    }
    return sum + count
  }, 0)
}

export function parseAdminOverview(value: unknown): AdminOverviewSummary {
  const body = record(value)
  if (typeof body.problems !== 'number' || !Number.isSafeInteger(body.problems) || body.problems < 0 || typeof body.judging !== 'string' || !serviceStatuses.includes(body.judging as ServiceStatus)) {
    throw new Error('The service returned an unsupported summary response.')
  }
  return {
    accountCount: aggregateCount(body.accounts),
    mailCount: aggregateCount(body.mail),
    problemCount: body.problems,
    judgingStatus: body.judging as ServiceStatus,
  }
}

export function parseJudgingDiagnostics(value: unknown): JudgingDiagnostics {
  const body = record(value)
  const status = oneOf(body.status, serviceStatuses, 'The service returned an unsupported judging status response.')
  if (!Object.hasOwn(body, 'queue') || !Object.hasOwn(body, 'workers') || !Object.hasOwn(body, 'runner')) {
    throw new Error('The service returned an unsupported judging status response.')
  }
  const queue = body.queue === null ? null : parseQueue(body.queue)
  const workers = body.workers === null ? null : parseWorkers(body.workers)
  const runner = body.runner === null ? null : parseRunner(body.runner)
  const allNull = queue === null && workers === null && runner === null
  if (status === 'unavailable') {
    if (!allNull) throw new Error('Unavailable judging diagnostics must not include partial service details.')
  } else if (status === 'disabled') {
    if (queue?.status !== 'disabled' || workers !== null || runner?.status !== 'disabled' || runner.checkedAt !== null) {
      throw new Error('The service returned contradictory disabled judging diagnostics.')
    }
  } else {
    if (!queue || !workers || !runner || queue.status === 'disabled' || runner.status === 'disabled') {
      throw new Error('The service returned incomplete judging diagnostics.')
    }
    const fullyHealthy = queue.status === 'up' && runner.status === 'up' && workers.ready === workers.expected
    if ((status === 'ok' && !fullyHealthy) || (status === 'degraded' && fullyHealthy)) {
      throw new Error('The service returned contradictory judging diagnostics.')
    }
  }
  return { status, queue, workers, runner }
}
export function classifyAdminOverviewFailure(error: unknown): 'unavailable' | 'error' {
  return error instanceof ApiError && (error.status === 0 || error.status === 503)
    ? 'unavailable'
    : 'error'
}
