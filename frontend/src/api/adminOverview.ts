import { ApiError } from './client.ts'

export type ServiceHealth = { status: 'ok' }

export type AdminOverviewSummary = {
  accountCount: number
  mailCount: number
  problemCount: number
  judgingStatus: 'unavailable'
}

export type JudgingDiagnostics = {
  status: 'unavailable'
  queue: null
  workers: null
  runner: null
}

function record(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error('The service returned an unsupported response.')
  }
  return value as Record<string, unknown>
}

export function parseServiceHealth(value: unknown): ServiceHealth {
  const body = record(value)
  if (body.status !== 'ok') throw new Error('The service returned an unsupported health response.')
  return { status: 'ok' }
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
  if (typeof body.problems !== 'number' || !Number.isSafeInteger(body.problems) || body.problems < 0 || body.judging !== 'unavailable') {
    throw new Error('The service returned an unsupported summary response.')
  }
  return {
    accountCount: aggregateCount(body.accounts),
    mailCount: aggregateCount(body.mail),
    problemCount: body.problems,
    judgingStatus: body.judging,
  }
}

export function parseJudgingDiagnostics(value: unknown): JudgingDiagnostics {
  const body = record(value)
  if (body.status !== 'unavailable' || body.queue !== null || body.workers !== null || body.runner !== null) {
    throw new Error('The service returned an unsupported judging status response.')
  }
  return { status: 'unavailable', queue: null, workers: null, runner: null }
}
export function classifyAdminOverviewFailure(error: unknown): 'unavailable' | 'error' {
  return error instanceof ApiError && (error.status === 0 || error.status === 503)
    ? 'unavailable'
    : 'error'
}
