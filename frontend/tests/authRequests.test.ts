import assert from 'node:assert/strict'
import { afterEach, describe, it } from 'node:test'
import {
  acceptInvitation,
  confirmEmailVerification,
  confirmPasswordReset,
  createAdminSession,
  createSession,
  endSession,
  registerStudent,
  requestEmailVerification,
  requestPasswordReset,
} from '../src/api/authRequests.ts'
import { clearCsrfToken } from '../src/api/client.ts'

const originalFetch = globalThis.fetch

afterEach(() => {
  globalThis.fetch = originalFetch
  clearCsrfToken()
})

describe('authentication API requests', () => {
  const cases: Array<{ label: string; path: string; payload: Record<string, string>; send: () => Promise<unknown> }> = [
    { label: 'student/teacher login', path: '/api/v1/sessions', payload: { email: 'student@example.edu', password: 'password' }, send: () => createSession({ email: 'student@example.edu', password: 'password' }) },
    { label: 'administrator login', path: '/api/v1/admin/sessions', payload: { email: 'admin@example.edu', password: 'password' }, send: () => createAdminSession({ email: 'admin@example.edu', password: 'password' }) },
    { label: 'student registration', path: '/api/v1/registrations', payload: { email: 'student@example.edu', password: 'password' }, send: () => registerStudent({ email: 'student@example.edu', password: 'password' }) },
    { label: 'invitation acceptance', path: '/api/v1/invitations/accept', payload: { token: 'invitation-token', password: 'password' }, send: () => acceptInvitation({ token: 'invitation-token', password: 'password' }) },
    { label: 'verification request', path: '/api/v1/verifications', payload: { email: 'student@example.edu' }, send: () => requestEmailVerification({ email: 'student@example.edu' }) },
    { label: 'verification confirmation', path: '/api/v1/verifications/confirm', payload: { token: 'verification-token' }, send: () => confirmEmailVerification({ token: 'verification-token' }) },
    { label: 'password reset request', path: '/api/v1/password-resets', payload: { email: 'student@example.edu' }, send: () => requestPasswordReset({ email: 'student@example.edu' }) },
    { label: 'password reset confirmation', path: '/api/v1/password-resets/confirm', payload: { token: 'reset-token', newPassword: 'new-password' }, send: () => confirmPasswordReset({ token: 'reset-token', newPassword: 'new-password' }) },
  ]

  for (const entry of cases) {
    it(`sends the documented fields for ${entry.label}`, async () => {
      clearCsrfToken()
      const calls: Array<{ url: string; init?: RequestInit }> = []
      globalThis.fetch = (async (input, init) => {
        const url = String(input)
        calls.push({ url, init })
        if (url === '/api/v1/me') {
          return new Response(null, { headers: { 'X-CSRF-Token': 'memory-token' }, status: 401 })
        }
        return new Response(null, { status: 204 })
      }) as typeof fetch

      await entry.send()

      assert.deepEqual(calls.map((call) => call.url), ['/api/v1/me', entry.path])
      const request = calls[1].init
      assert.equal(request?.method, 'POST')
      assert.equal(request?.credentials, 'include')
      assert.equal(new Headers(request?.headers).get('X-CSRF-Token'), 'memory-token')
      assert.deepEqual(JSON.parse(String(request?.body)), entry.payload)
    })
  }

  it('ends the current session with the documented DELETE endpoint', async () => {
    clearCsrfToken()
    const calls: Array<{ url: string; init?: RequestInit }> = []
    globalThis.fetch = (async (input, init) => {
      const url = String(input)
      calls.push({ url, init })
      if (url === '/api/v1/me') return new Response(null, { headers: { 'X-CSRF-Token': 'logout-csrf' }, status: 401 })
      return new Response(null, { status: 204 })
    }) as typeof fetch

    await endSession()

    assert.deepEqual(calls.map((call) => call.url), ['/api/v1/me', '/api/v1/sessions/current'])
    assert.equal(calls[1].init?.method, 'DELETE')
    assert.equal(calls[1].init?.credentials, 'include')
    assert.equal(new Headers(calls[1].init?.headers).get('X-CSRF-Token'), 'logout-csrf')
  })
})
