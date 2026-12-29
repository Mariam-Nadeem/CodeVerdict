export const API_BASE_PATH = '/api/v1'
const CSRF_HEADER = 'X-CSRF-Token'

let csrfToken: string | null = null
let csrfSequence: Promise<void> = Promise.resolve()

export class ApiError extends Error {
  readonly status: number
  readonly code?: string
  readonly retryAfter?: string
  readonly rows?: number[]

  constructor(message: string, status: number, code?: string, retryAfter?: string | null, rows?: number[]) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.retryAfter = retryAfter ?? undefined
    this.rows = rows
  }
}

export function isExpiredSessionResponse(error: unknown): error is ApiError {
  return error instanceof ApiError && error.status === 401
}

function isMePath(path: string) {
  return path === '/me' || path.startsWith('/me?')
}

function captureCsrfToken(response: Response) {
  const token = response.headers.get(CSRF_HEADER)
  if (token?.trim()) csrfToken = token
}

export function clearCsrfToken() {
  csrfToken = null
}

async function makeApiError(response: Response) {
  let code: string | undefined
  let rows: number[] | undefined
  let message = response.status === 401
    ? 'Your session is not active.'
    : 'The requested information is unavailable.'
  try {
    const body: unknown = await response.json()
    if (typeof body === 'object' && body !== null && 'error' in body) {
      const errorBody = body.error
      if (typeof errorBody === 'object' && errorBody !== null) {
        if ('code' in errorBody && typeof errorBody.code === 'string') code = errorBody.code
        if ('message' in errorBody && typeof errorBody.message === 'string') message = errorBody.message
        if ('rows' in errorBody && Array.isArray(errorBody.rows) && errorBody.rows.every((row) => Number.isSafeInteger(row) && Number(row) >= 2)) rows = errorBody.rows as number[]
      }
    }
  } catch {
    // Keep a generic message if the server did not return a safe JSON error.
  }
  return new ApiError(message, response.status, code, response.headers.get('Retry-After'), rows)
}

function fetchFailed(error: unknown): never {
  if (error instanceof DOMException && error.name === 'AbortError') throw error
  throw new ApiError('The CodeVerdict service could not be reached.', 0, 'NETWORK_UNAVAILABLE')
}

async function bootstrapCsrfToken() {
  if (csrfToken) return
  try {
    await request('/me', {
      cache: 'no-store',
      headers: { Accept: 'application/json' },
      method: 'GET',
    })
  } catch (error) {
    if (!(error instanceof ApiError && error.status === 401)) throw error
  }
  if (!csrfToken) {
    throw new ApiError('A security token could not be obtained. Refresh the page and try again.', 503, 'CSRF_UNAVAILABLE')
  }
}

async function serializeCsrfOperation<T>(operation: () => Promise<T>): Promise<T> {
  const previous = csrfSequence
  let release!: () => void
  csrfSequence = new Promise<void>((resolve) => { release = resolve })
  await previous
  try {
    return await operation()
  } finally {
    release()
  }
}

async function request<T>(path: string, init: RequestInit, expectedStatus?: number): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API_BASE_PATH}${path}`, {
      credentials: 'include',
      ...init,
    })
  } catch (error) {
    return fetchFailed(error)
  }

  if (isMePath(path)) captureCsrfToken(response)
  if (!response.ok) throw await makeApiError(response)
  if (expectedStatus !== undefined && response.status !== expectedStatus) {
    throw new ApiError('The service returned an unexpected status.', response.status, 'INVALID_RESPONSE')
  }
  if (response.status === 204) return undefined as T

  const contentType = response.headers.get('Content-Type') ?? ''
  if (init.method !== 'GET' && !contentType.toLowerCase().includes('application/json')) {
    if (expectedStatus !== undefined) {
      throw new ApiError('The service returned an unexpected response type.', response.status, 'INVALID_RESPONSE')
    }
    return undefined as T
  }
  try {
    return await response.json() as T
  } catch {
    throw new ApiError('The service returned an invalid response.', response.status, 'INVALID_RESPONSE')
  }
}

export async function apiGet<T>(path: string, signal?: AbortSignal): Promise<T> {
  const performRequest = () => request<T>(path, {
    ...(isMePath(path) ? { cache: 'no-store' as const } : {}),
    headers: { Accept: 'application/json' },
    method: 'GET',
    signal,
  })
  return isMePath(path) ? serializeCsrfOperation(performRequest) : performRequest()
}

export async function apiGetWithStatus<T>(path: string, acceptedStatuses: readonly number[], signal?: AbortSignal): Promise<{ status: number; data: T }> {
  const performRequest = async () => {
    let response: Response
    try {
      response = await fetch(`${API_BASE_PATH}${path}`, {
        credentials: 'include',
        cache: 'no-store',
        headers: { Accept: 'application/json' },
        method: 'GET',
        signal,
      })
    } catch (error) {
      return fetchFailed(error)
    }
    if (isMePath(path)) captureCsrfToken(response)
    if (!response.ok && !acceptedStatuses.includes(response.status)) throw await makeApiError(response)
    if (response.status === 204) return { status: response.status, data: undefined as T }
    try {
      return { status: response.status, data: await response.json() as T }
    } catch {
      throw new ApiError('The service returned an invalid response.', response.status, 'INVALID_RESPONSE')
    }
  }
  return isMePath(path) ? serializeCsrfOperation(performRequest) : performRequest()
}

export type ApiDownload = { blob: Blob; filename: string | null }

function responseFilename(header: string | null): string | null {
  if (!header) return null
  const extended = header.match(/(?:^|;)\s*filename\*\s*=\s*UTF-8''([^;]+)/i)?.[1]
  if (extended) {
    try { return decodeURIComponent(extended.trim().replace(/^"|"$/g, '')) } catch { return null }
  }
  const ordinary = header.match(/(?:^|;)\s*filename\s*=\s*(?:"((?:\\.|[^"])*)"|([^;]*))/i)
  const value = ordinary?.[1]?.replace(/\\(["\\])/g, '$1') ?? ordinary?.[2]?.trim()
  return value || null
}

export async function apiDownload(path: string, signal?: AbortSignal): Promise<ApiDownload> {
  let response: Response
  try {
    response = await fetch(`${API_BASE_PATH}${path}`, {
      credentials: 'include',
      cache: 'no-store',
      headers: { Accept: 'text/csv' },
      method: 'GET',
      signal,
    })
  } catch (error) {
    return fetchFailed(error)
  }
  if (!response.ok) throw await makeApiError(response)
  if (!(response.headers.get('Content-Type') ?? '').toLowerCase().includes('text/csv')) {
    throw new ApiError('The service returned an unsupported CSV response.', response.status, 'INVALID_RESPONSE')
  }
  try {
    return { blob: await response.blob(), filename: responseFilename(response.headers.get('Content-Disposition')) }
  } catch {
    throw new ApiError('The service returned an invalid CSV response.', response.status, 'INVALID_RESPONSE')
  }
}

async function apiMutation<T>(method: 'POST' | 'PUT' | 'PATCH' | 'DELETE', path: string, body?: unknown, signal?: AbortSignal, ifMatch?: number, extraHeaders?: Record<string, string>, expectedStatus?: number): Promise<T> {
  return serializeCsrfOperation(async () => {
    await bootstrapCsrfToken()
    const send = () => {
      const headers: Record<string, string> = {
        Accept: 'application/json',
        [CSRF_HEADER]: csrfToken as string,
        ...extraHeaders,
      }
      if (ifMatch !== undefined) {
        if (!Number.isSafeInteger(ifMatch) || ifMatch < 1) throw new ApiError('The requested version is invalid.', 0, 'INVALID_VERSION')
        headers['If-Match'] = String(ifMatch)
      }
      const hasBody = body !== undefined
      const isFormData = typeof FormData !== 'undefined' && body instanceof FormData
      if (hasBody && !isFormData) headers['Content-Type'] = 'application/json'
      return request<T>(path, {
        headers,
        method,
        ...(hasBody ? { body: isFormData ? body as FormData : JSON.stringify(body) } : {}),
        signal,
      }, expectedStatus)
    }

    try {
      const result = await send()
      if (method === 'DELETE' && path === '/sessions/current') clearCsrfToken()
      return result
    } catch (error) {
      if (!(error instanceof ApiError && error.status === 403 && error.code === 'CSRF')) throw error
      clearCsrfToken()
      await bootstrapCsrfToken()
      const result = await send()
      if (method === 'DELETE' && path === '/sessions/current') clearCsrfToken()
      return result
    }
  })
}

export function apiPost<T = void>(path: string, body: unknown, signal?: AbortSignal) {
  return apiMutation<T>('POST', path, body, signal)
}

export function apiAuthMutation<T>(method: 'POST' | 'DELETE', path: string, status: 200 | 201 | 202 | 204, body?: unknown, signal?: AbortSignal) {
  return apiMutation<T>(method, path, body, signal, undefined, undefined, status)
}

export function apiPostWithHeaders<T = void>(path: string, body: unknown, headers: Record<string, string>, signal?: AbortSignal) {
  return apiMutation<T>('POST', path, body, signal, undefined, headers)
}

export function apiPostForm<T = void>(path: string, body: FormData, signal?: AbortSignal, ifMatch?: number) {
  return apiMutation<T>('POST', path, body, signal, ifMatch)
}

export function apiPut<T = void>(path: string, body: unknown, signal?: AbortSignal) {
  return apiMutation<T>('PUT', path, body, signal)
}

export function apiPatch<T = void>(path: string, body: unknown, signal?: AbortSignal) {
  return apiMutation<T>('PATCH', path, body, signal)
}

export function apiDelete<T = void>(path: string, signal?: AbortSignal, ifMatch?: number) {
  return apiMutation<T>('DELETE', path, undefined, signal, ifMatch)
}

export function apiDeleteWithBody<T = void>(path: string, body: unknown, signal?: AbortSignal) {
  return apiMutation<T>('DELETE', path, body, signal)
}
