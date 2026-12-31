import { announceSessionChange } from '../auth/sessionEvents.ts'
import { ApiError, apiAuthMutation } from './client.ts'

function invalidResponse(status: number): never {
  throw new ApiError('The authentication service returned an unexpected response.', status, 'INVALID_RESPONSE')
}

async function signIn(path: string, credentials: Credentials, admin: boolean, signal?: AbortSignal) {
  const result = await apiAuthMutation<unknown>('POST', path, 201, credentials, signal)
  if (typeof result !== 'object' || result === null || !('id' in result) ||
      typeof result.id !== 'string' || !result.id.trim() || !('role' in result) ||
      !(admin ? result.role === 'Admin' : result.role === 'Teacher' || result.role === 'Student')) {
    invalidResponse(201)
  }
  announceSessionChange()
}

async function sendMailRequest(path: string, values: unknown, signal?: AbortSignal) {
  const result = await apiAuthMutation<unknown>('POST', path, 202, values, signal)
  if (typeof result !== 'object' || result === null || !('message' in result) ||
      typeof result.message !== 'string' || !result.message.trim()) invalidResponse(202)
}

export type Credentials = { email: string; password: string }

export function createSession(credentials: Credentials, signal?: AbortSignal) {
  return signIn('/sessions', credentials, false, signal)
}

export function createAdminSession(credentials: Credentials, signal?: AbortSignal) {
  return signIn('/admin/sessions', credentials, true, signal)
}

export function endSession(signal?: AbortSignal) {
  return apiAuthMutation<void>('DELETE', '/sessions/current', 204, undefined, signal).then(announceSessionChange)
}

export function registerStudent(values: { email: string; password: string }, signal?: AbortSignal) {
  return sendMailRequest('/registrations', values, signal)
}

export async function acceptInvitation(values: { token: string; password: string }, signal?: AbortSignal) {
  const result = await apiAuthMutation<unknown>('POST', '/invitations/accept', 200, values, signal)
  if (typeof result !== 'object' || result === null || !('status' in result) ||
      result.status !== 'active') invalidResponse(200)
}

export function requestEmailVerification(values: { email: string }, signal?: AbortSignal) {
  return sendMailRequest('/verifications', values, signal)
}

export function confirmEmailVerification(values: { token: string }, signal?: AbortSignal) {
  return apiAuthMutation<void>('POST', '/verifications/confirm', 204, values, signal).then(announceSessionChange)
}

export function requestPasswordReset(values: { email: string }, signal?: AbortSignal) {
  return sendMailRequest('/password-resets', values, signal)
}

export function confirmPasswordReset(values: { token: string; newPassword: string }, signal?: AbortSignal) {
  return apiAuthMutation<void>('POST', '/password-resets/confirm', 204, values, signal).then(announceSessionChange)
}
