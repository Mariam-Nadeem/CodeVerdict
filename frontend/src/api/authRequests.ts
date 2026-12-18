import { apiDelete, apiPost } from './client.ts'

export type Credentials = { email: string; password: string }

export function createSession(credentials: Credentials, signal?: AbortSignal) {
  return apiPost('/sessions', credentials, signal)
}

export function createAdminSession(credentials: Credentials, signal?: AbortSignal) {
  return apiPost('/admin/sessions', credentials, signal)
}

export function endSession(signal?: AbortSignal) {
  return apiDelete('/sessions/current', signal)
}

export function registerStudent(values: { email: string; password: string }, signal?: AbortSignal) {
  return apiPost('/registrations', values, signal)
}

export function acceptInvitation(values: { token: string; password: string }, signal?: AbortSignal) {
  return apiPost('/invitations/accept', values, signal)
}

export function requestEmailVerification(values: { email: string }, signal?: AbortSignal) {
  return apiPost('/verifications', values, signal)
}

export function confirmEmailVerification(values: { token: string }, signal?: AbortSignal) {
  return apiPost('/verifications/confirm', values, signal)
}

export function requestPasswordReset(values: { email: string }, signal?: AbortSignal) {
  return apiPost('/password-resets', values, signal)
}

export function confirmPasswordReset(values: { token: string; newPassword: string }, signal?: AbortSignal) {
  return apiPost('/password-resets/confirm', values, signal)
}
