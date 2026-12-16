import assert from 'node:assert/strict'
import { afterEach, describe, it } from 'node:test'
import { ApiError, API_BASE_PATH, apiGet } from '../src/api/client.ts'

const originalFetch = globalThis.fetch

afterEach(() => {
  globalThis.fetch = originalFetch
})

describe('same-origin API client', () => {
  it('uses the documented API prefix and includes cookie credentials for session reads', async () => {
    let requestedUrl = ''
    let requestedCredentials: RequestCredentials | undefined
    globalThis.fetch = (async (input, init) => {
      requestedUrl = String(input)
      requestedCredentials = init?.credentials
      return new Response(JSON.stringify({ id: 'u1', email: 'user@example.edu', role: 'Teacher' }), {
        headers: { 'Content-Type': 'application/json' },
        status: 200,
      })
    }) as typeof fetch

    const response = await apiGet<{ id: string }>('/me')
    assert.equal(API_BASE_PATH, '/api/v1')
    assert.equal(requestedUrl, '/api/v1/me')
    assert.equal(requestedCredentials, 'include')
    assert.equal(response.id, 'u1')
  })

  it('maps documented safe JSON error envelopes to ApiError', async () => {
    globalThis.fetch = (async () => new Response(JSON.stringify({ error: { code: 'SESSION_REQUIRED', message: 'Your session is not active.' } }), {
      headers: { 'Content-Type': 'application/json' },
      status: 401,
    })) as typeof fetch

    await assert.rejects(apiGet('/me'), (error: unknown) => {
      assert.ok(error instanceof ApiError)
      assert.equal(error.status, 401)
      assert.equal(error.code, 'SESSION_REQUIRED')
      assert.equal(error.message, 'Your session is not active.')
      return true
    })
  })

  it('fails with a generic response error when successful JSON is malformed', async () => {
    globalThis.fetch = (async () => new Response('{bad json', { status: 200 })) as typeof fetch
    await assert.rejects(apiGet('/me'), (error: unknown) => error instanceof ApiError && error.code === 'INVALID_RESPONSE')
  })
})
