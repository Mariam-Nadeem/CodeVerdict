import { ApiError, apiPost } from './client.ts'

export type AdminInvitationInput = {
  name: string
  email: string
  role: 'Teacher' | 'Student'
}

export type AdminInvitationResult = {
  id: string
  state: 'invited'
  version: number
  job: { id: string; status: 'queued' }
}

export function validateAdminInvitation(input: {
  name: string
  email: string
  role: string
}) {
  const name = input.name.trim()
  const email = input.email.trim()
  if (!name) return 'Enter a name.'
  if (name.length > 160 || /[\p{Cc}]/u.test(name)) return 'Name must be 160 characters or fewer and cannot contain control characters.'
  if (email.length > 254 || !/^[a-z0-9_+%-]+(?:\.[a-z0-9_+%-]+)*@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/iu.test(email)) return 'Enter a valid email address.'
  if (input.role !== 'Teacher' && input.role !== 'Student') return 'Choose Teacher or Student.'
  return null
}

function record(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) throw new ApiError('The service returned an unsupported invitation response.', 502, 'INVALID_RESPONSE')
  return value as Record<string, unknown>
}

export function parseAdminInvitationResult(value: unknown): AdminInvitationResult {
  const account = record(value)
  const job = record(account.job)
  if (
    typeof account.id !== 'string' || !account.id ||
    account.state !== 'invited' ||
    typeof account.version !== 'number' || !Number.isSafeInteger(account.version) || account.version < 1 ||
    typeof job.id !== 'string' || !job.id ||
    job.status !== 'queued'
  ) throw new ApiError('The service returned an unsupported invitation response.', 502, 'INVALID_RESPONSE')
  return { id: account.id, state: 'invited', version: account.version, job: { id: job.id, status: 'queued' } }
}

export async function createAdminInvitation(input: AdminInvitationInput) {
  const result = await apiPost<unknown>('/admin/users', {
    name: input.name.trim(),
    email: input.email.trim(),
    role: input.role,
    invite: true,
  })
  return parseAdminInvitationResult(result)
}

export function adminInvitationFailureMessage(error: unknown) {
  if (!(error instanceof ApiError)) return 'The invitation could not be sent. Try again.'
  if (error.status === 0 || error.code === 'NETWORK_UNAVAILABLE') return 'The service could not be reached. Check your connection and try again.'
  if (error.code === 'CSRF') return 'Your security check expired. Refresh the page and try again.'
  if (error.status === 401 || error.status === 403) return 'Your Admin session is not authorized to send invitations. Sign in again or contact an administrator.'
  if (error.status === 409 || error.code === 'CONFLICT') return 'An account with this email may already exist. Review the Accounts list; use Resend invite for an existing invited account.'
  if (error.status === 422 || error.code === 'VALIDATION') return 'The service rejected these details. Check the name, email address and role.'
  if (error.status === 429 || error.code === 'THROTTLED') return 'Too many invitation requests were made. Wait before trying again.'
  if (error.status === 503 || error.code === 'MAIL_UNAVAILABLE') return 'Invitation delivery is unavailable because the backend mail service is not configured.'
  return error.message || 'The invitation could not be sent. Try again.'
}
