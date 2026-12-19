import assert from 'node:assert/strict'
import { afterEach, describe, it } from 'node:test'
import { ApiError, API_BASE_PATH, apiDelete, apiDeleteWithBody, apiGet, apiPatch, apiPost, apiPostForm, apiPut, clearCsrfToken } from '../src/api/client.ts'

const originalFetch = globalThis.fetch

afterEach(() => {
  globalThis.fetch = originalFetch
  clearCsrfToken()
})

describe('same-origin API client', () => {
  it('sends versioned account deletion as JSON with current CSRF and credentials', async () => {
    const requests: { path: string; method: string; headers: Headers; credentials?: RequestCredentials; body?: string }[] = []
    globalThis.fetch = (async (input, init) => {
      const path = String(input)
      requests.push({ path, method: init?.method ?? 'GET', headers: new Headers(init?.headers), credentials: init?.credentials, body: String(init?.body ?? '') })
      if (path === '/api/v1/me') return new Response(null, { status: 401, headers: { 'X-CSRF-Token': 'delete-csrf' } })
      return new Response(null, { status: 204 })
    }) as typeof fetch
    await apiDeleteWithBody('/admin/users/account-1', { version: 3 })
    const request = requests.at(-1)!
    assert.equal(request.path, '/api/v1/admin/users/account-1')
    assert.equal(request.method, 'DELETE')
    assert.equal(request.headers.get('X-CSRF-Token'), 'delete-csrf')
    assert.equal(request.headers.get('Content-Type'), 'application/json')
    assert.equal(request.credentials, 'include')
    assert.deepEqual(JSON.parse(request.body ?? ''), { version: 3 })
  })

  it('sends a problem-case edit with its current version and editable fields only', async () => {
    const requests: Array<{ method: string; path: string; headers: Headers; body: string }> = []
    globalThis.fetch = (async (input, init) => {
      const path = String(input)
      const method = init?.method ?? 'GET'
      requests.push({ method, path, headers: new Headers(init?.headers), body: String(init?.body ?? '') })
      if (method === 'GET') return new Response(null, { status: 401, headers: { 'X-CSRF-Token': 'case-edit-csrf' } })
      return new Response(JSON.stringify({ version: 8, status: 'draft' }), { status: 200, headers: { 'Content-Type': 'application/json' } })
    }) as typeof fetch

    await apiPatch('/problems/problem-1/cases/case-1', { version: 7, input: 'new input', expected: 'new output', weight: 0.5 })
    const request = requests.at(-1)!
    assert.equal(request.method, 'PATCH')
    assert.equal(request.path, '/api/v1/problems/problem-1/cases/case-1')
    assert.equal(request.headers.get('X-CSRF-Token'), 'case-edit-csrf')
    assert.deepEqual(JSON.parse(request.body), { version: 7, input: 'new input', expected: 'new output', weight: 0.5 })
  })

  it('sends a problem-case delete with If-Match and no body', async () => {
    const requests: Array<{ method: string; path: string; headers: Headers; body?: BodyInit | null }> = []
    globalThis.fetch = (async (input, init) => {
      const path = String(input)
      const method = init?.method ?? 'GET'
      requests.push({ method, path, headers: new Headers(init?.headers), body: init?.body })
      if (method === 'GET') return new Response(null, { status: 401, headers: { 'X-CSRF-Token': 'case-delete-csrf' } })
      return new Response(null, { status: 204 })
    }) as typeof fetch

    await apiDelete('/problems/problem-1/cases/case-1', undefined, 7)
    const request = requests.at(-1)!
    assert.equal(request.method, 'DELETE')
    assert.equal(request.path, '/api/v1/problems/problem-1/cases/case-1')
    assert.equal(request.headers.get('X-CSRF-Token'), 'case-delete-csrf')
    assert.equal(request.headers.get('If-Match'), '7')
    assert.equal(request.body, undefined)
  })

  it('preserves a stale-version conflict from a case mutation', async () => {
    globalThis.fetch = (async (_input, init) => {
      if (init?.method === 'GET') return new Response(null, { status: 401, headers: { 'X-CSRF-Token': 'case-stale-csrf' } })
      return new Response(JSON.stringify({ error: { code: 'STALE', message: 'The version is stale.' } }), {
        status: 409, headers: { 'Content-Type': 'application/json' },
      })
    }) as typeof fetch

    await assert.rejects(apiPatch('/problems/problem-1/cases/case-1', { version: 7, input: '', expected: '', weight: 1 }), (error: unknown) => (
      error instanceof ApiError && error.status === 409 && error.code === 'STALE' && error.message === 'The version is stale.'
    ))
  })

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

  it('retains safe CSV row numbers from the server validation envelope', async () => {
    globalThis.fetch = (async () => new Response(JSON.stringify({ error: { code: 'CSV', message: 'Request could not be completed.', rows: [2, 4] } }), {
      headers: { 'Content-Type': 'application/json' }, status: 422,
    })) as typeof fetch
    await assert.rejects(apiGet('/admin/students/import'), (error: unknown) => {
      assert.ok(error instanceof ApiError)
      assert.deepEqual(error.rows, [2, 4])
      return true
    })
  })

  it('fails with a generic response error when successful JSON is malformed', async () => {
    globalThis.fetch = (async () => new Response('{bad json', { status: 200 })) as typeof fetch
    await assert.rejects(apiGet('/me'), (error: unknown) => error instanceof ApiError && error.code === 'INVALID_RESPONSE')
  })

  it('bootstraps CSRF from /me in memory and sends it with every mutation method', async () => {
    clearCsrfToken()
    const requests: Array<{ url: string; method: string; credentials?: RequestCredentials; headers: Headers }> = []
    globalThis.fetch = (async (input, init) => {
      const headers = new Headers(init?.headers)
      const method = init?.method ?? 'GET'
      requests.push({ url: String(input), method, credentials: init?.credentials, headers })
      if (method === 'GET') {
        return new Response(JSON.stringify({ error: { code: 'SESSION_REQUIRED', message: 'Your session is not active.' } }), {
          headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': 'csrf-memory-only' },
          status: 401,
        })
      }
      return new Response(null, { status: 204 })
    }) as typeof fetch

    await apiPost('/registrations', { email: 'student@example.edu', password: 'a-long-password' })
    await apiPatch('/resource/1', { version: 1 })
    await apiDelete('/sessions/current')

    assert.deepEqual(requests.map(({ method }) => method), ['GET', 'POST', 'PATCH', 'DELETE'])
    assert.equal(requests[0].url, '/api/v1/me')
    for (const sent of requests) assert.equal(sent.credentials, 'include')
    for (const sent of requests.slice(1)) assert.equal(sent.headers.get('X-CSRF-Token'), 'csrf-memory-only')
    assert.equal(requests[1].headers.get('Content-Type'), 'application/json')
    assert.equal(requests[2].headers.get('Content-Type'), 'application/json')
    assert.equal(requests[3].headers.get('Content-Type'), null)
  })

  it('does not send a mutation when the server provides no CSRF token', async () => {
    clearCsrfToken()
    const methods: string[] = []
    globalThis.fetch = (async (_input, init) => {
      methods.push(init?.method ?? 'GET')
      return new Response(JSON.stringify({ error: { code: 'SESSION_REQUIRED', message: 'Your session is not active.' } }), {
        headers: { 'Content-Type': 'application/json' },
        status: 401,
      })
    }) as typeof fetch

    await assert.rejects(apiPost('/sessions', { email: 'user@example.edu', password: 'password' }), (error: unknown) => (
      error instanceof ApiError && error.status === 503 && error.code === 'CSRF_UNAVAILABLE'
    ))
    assert.deepEqual(methods, ['GET'])
  })

  it('preserves the retry-after value for rate-limited requests', async () => {
    globalThis.fetch = (async () => new Response(JSON.stringify({ error: { code: 'RATE_LIMITED', message: 'Please wait.' } }), {
      headers: { 'Content-Type': 'application/json', 'Retry-After': '30' },
      status: 429,
    })) as typeof fetch

    await assert.rejects(apiGet('/me'), (error: unknown) => error instanceof ApiError && error.retryAfter === '30')
  })

  it('serializes session refreshes with mutations so the cookie and header stay paired', async () => {
    clearCsrfToken()
    let cookieValue = ''
    let meCalls = 0
    const calls: string[] = []
    let markFirstMeStarted!: () => void
    const firstMeStarted = new Promise<void>((resolve) => { markFirstMeStarted = resolve })
    let releaseFirstMe!: () => void
    const firstMeGate = new Promise<void>((resolve) => { releaseFirstMe = resolve })
    globalThis.fetch = (async (input, init) => {
      const method = init?.method ?? 'GET'
      calls.push(method)
      if (method === 'GET') {
        meCalls += 1
        if (meCalls === 1) {
          markFirstMeStarted()
          await firstMeGate
        }
        cookieValue = `csrf-${meCalls}`
        return new Response(null, { headers: { 'X-CSRF-Token': cookieValue }, status: 401 })
      }
      const sentToken = new Headers(init?.headers).get('X-CSRF-Token')
      return sentToken === cookieValue
        ? new Response(null, { status: 204 })
        : new Response(JSON.stringify({ error: { code: 'CSRF', message: 'Request could not be completed.' } }), {
            headers: { 'Content-Type': 'application/json' },
            status: 403,
          })
    }) as typeof fetch

    const sessionRead = apiGet('/me').catch(() => undefined)
    await firstMeStarted
    const mutation = apiPost('/registrations', { email: 'student@example.edu', password: 'long-password' })
    await new Promise((resolve) => setTimeout(resolve, 0))
    assert.deepEqual(calls, ['GET'])

    releaseFirstMe()
    await Promise.all([sessionRead, mutation])
    assert.deepEqual(calls, ['GET', 'POST'])
  })

  it('refreshes /me once and retries after a backend CSRF denial', async () => {
    clearCsrfToken()
    let cookieValue = ''
    let meCalls = 0
    let postCalls = 0
    globalThis.fetch = (async (input, init) => {
      if (String(input) === '/api/v1/me') {
        meCalls += 1
        cookieValue = `csrf-rotated-${meCalls}`
        return new Response(null, { headers: { 'X-CSRF-Token': cookieValue }, status: 401 })
      }
      postCalls += 1
      const sentToken = new Headers(init?.headers).get('X-CSRF-Token')
      if (sentToken !== cookieValue) {
        return new Response(JSON.stringify({ error: { code: 'CSRF', message: 'Request could not be completed.' } }), {
          headers: { 'Content-Type': 'application/json' },
          status: 403,
        })
      }
      return new Response(null, { status: 204 })
    }) as typeof fetch

    await apiGet('/me').catch(() => undefined)
    cookieValue = 'rotated-in-another-tab'
    await apiPost('/sessions', { email: 'teacher@example.edu', password: 'password' })

    assert.equal(meCalls, 2)
    assert.equal(postCalls, 2)
  })

  it('sends CSRF-protected PUT drafts and multipart uploads without overriding the boundary', async () => {
    clearCsrfToken()
    const requests: Array<{ method: string; headers: Headers; body: BodyInit | null | undefined }> = []
    globalThis.fetch = (async (input, init) => {
      const method = init?.method ?? 'GET'
      requests.push({ method, headers: new Headers(init?.headers), body: init?.body })
      if (String(input) === '/api/v1/me') return new Response(null, { headers: { 'X-CSRF-Token': 'csrf-for-put-and-file' }, status: 401 })
      return new Response(JSON.stringify({ ok: true }), { headers: { 'Content-Type': 'application/json' }, status: 200 })
    }) as typeof fetch

    await apiPut('/tests/t1/drafts/p1/python', { revision: 0, source: 'print(1)' })
    const form = new FormData()
    form.append('file', new Blob(['name,email\nTest,test@example.test'], { type: 'text/csv' }), 'students.csv')
    await apiPostForm('/admin/students/import', form)
    await apiPostForm('/problems/p1/cases/import', form, undefined, 4)

    assert.deepEqual(requests.map((request) => request.method), ['GET', 'PUT', 'POST', 'POST'])
    assert.equal(requests[1]?.headers.get('X-CSRF-Token'), 'csrf-for-put-and-file')
    assert.equal(requests[2]?.headers.get('X-CSRF-Token'), 'csrf-for-put-and-file')
    assert.equal(requests[1]?.headers.get('Content-Type'), 'application/json')
    assert.equal(requests[2]?.headers.get('Content-Type'), null)
    assert.ok(requests[2]?.body instanceof FormData)
    assert.equal(requests[3]?.headers.get('X-CSRF-Token'), 'csrf-for-put-and-file')
    assert.equal(requests[3]?.headers.get('If-Match'), '4')
    assert.equal(requests[3]?.headers.get('Content-Type'), null)
  })
})
