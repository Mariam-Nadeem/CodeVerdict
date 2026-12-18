import assert from 'node:assert/strict'
import { afterEach, describe, it } from 'node:test'
import { adminInvitationFailureMessage, createAdminInvitation, parseAdminInvitationResult, validateAdminInvitation } from '../src/api/adminInvitations.ts'
import { ApiError, clearCsrfToken } from '../src/api/client.ts'

const originalFetch = globalThis.fetch

afterEach(() => {
  globalThis.fetch = originalFetch
  clearCsrfToken()
})

describe('Admin invitation workflow', () => {
  it('validates the backend-supported name, email and role constraints', () => {
    assert.equal(validateAdminInvitation({ name: ' teacher ', email: 'teacher@example.test', role: 'Teacher' }), null)
    assert.match(validateAdminInvitation({ name: ' ', email: 'teacher@example.test', role: 'Teacher' }) ?? '', /name/i)
    assert.match(validateAdminInvitation({ name: 'x'.repeat(161), email: 'teacher@example.test', role: 'Teacher' }) ?? '', /160/)
    assert.match(validateAdminInvitation({ name: 'teacher', email: 'not-an-email', role: 'Teacher' }) ?? '', /email/i)
    assert.match(validateAdminInvitation({ name: 'teacher', email: 'teacher@example.test', role: '' }) ?? '', /Choose Teacher or Student/i)
  })

  it('posts an authenticated CSRF-protected invitation and accepts only a queued backend response', async () => {
    const requests: Array<{ path: string; method: string; credentials?: RequestCredentials; headers: Headers; body?: string }> = []
    globalThis.fetch = (async (input, init) => {
      const path = String(input)
      const method = init?.method ?? 'GET'
      const headers = new Headers(init?.headers)
      requests.push({ path, method, credentials: init?.credentials, headers, body: typeof init?.body === 'string' ? init.body : undefined })
      if (path === '/api/v1/me') return new Response(JSON.stringify({ error: { code: 'SESSION_REQUIRED', message: 'Your session is not active.' } }), {
        headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': 'invitation-csrf-token' }, status: 401,
      })
      return new Response(JSON.stringify({ id: 'account-1', state: 'invited', version: 1, job: { id: 'mail-1', status: 'queued' } }), {
        headers: { 'Content-Type': 'application/json' }, status: 201,
      })
    }) as typeof fetch

    const result = await createAdminInvitation({ name: ' teacher ', email: ' teacher@example.test ', role: 'Teacher' })
    assert.deepEqual(result, { id: 'account-1', state: 'invited', version: 1, job: { id: 'mail-1', status: 'queued' } })
    assert.deepEqual(requests.map(({ path, method }) => [path, method]), [['/api/v1/me', 'GET'], ['/api/v1/admin/users', 'POST']])
    const post = requests[1]!
    assert.equal(post.credentials, 'include')
    assert.equal(post.headers.get('X-CSRF-Token'), 'invitation-csrf-token')
    assert.equal(post.headers.get('Content-Type'), 'application/json')
    assert.deepEqual(JSON.parse(post.body ?? ''), { name: 'teacher', email: 'teacher@example.test', role: 'Teacher', invite: true })
  })

  it('rejects responses that do not confirm an invited account and queued email job', () => {
    assert.throws(() => parseAdminInvitationResult({ id: 'account-1', state: 'active', version: 1, job: { id: 'mail-1', status: 'queued' } }), (error: unknown) => error instanceof ApiError && error.code === 'INVALID_RESPONSE')
    assert.throws(() => parseAdminInvitationResult({ id: 'account-1', state: 'invited', version: 1 }), (error: unknown) => error instanceof ApiError && error.code === 'INVALID_RESPONSE')
    assert.throws(() => parseAdminInvitationResult({ id: 'account-1', state: 'invited', version: 1, job: { id: 'mail-1', status: 'sent' } }), (error: unknown) => error instanceof ApiError && error.code === 'INVALID_RESPONSE')
  })

  it('reports conflicts, validation, authorization, mail outage and throttling honestly', () => {
    assert.match(adminInvitationFailureMessage(new ApiError('Request could not be completed.', 409, 'CONFLICT')), /already exist|already have/i)
    assert.match(adminInvitationFailureMessage(new ApiError('Request could not be completed.', 422, 'VALIDATION')), /rejected/i)
    assert.match(adminInvitationFailureMessage(new ApiError('Request could not be completed.', 403, 'FORBIDDEN')), /Admin session/i)
    assert.match(adminInvitationFailureMessage(new ApiError('Request could not be completed.', 503, 'MAIL_UNAVAILABLE')), /mail service/i)
    assert.match(adminInvitationFailureMessage(new ApiError('Request could not be completed.', 429, 'THROTTLED')), /Too many/i)
  })
})
