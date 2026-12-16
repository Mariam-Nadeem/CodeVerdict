export const API_BASE_PATH = '/api/v1'

export class ApiError extends Error {
  readonly status: number
  readonly code?: string

  constructor(
    message: string,
    status: number,
    code?: string,
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

export async function apiGet<T>(path: string, signal?: AbortSignal): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API_BASE_PATH}${path}`, {
      credentials: 'include',
      headers: { Accept: 'application/json' },
      method: 'GET',
      signal,
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw new ApiError('The CodeVerdict service could not be reached.', 0, 'NETWORK_UNAVAILABLE')
  }

  if (!response.ok) {
    let code: string | undefined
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
        }
      }
    } catch {
      // Keep a generic message if the server did not return a safe JSON error.
    }
    throw new ApiError(message, response.status, code)
  }

  if (response.status === 204) return undefined as T
  try {
    return await response.json() as T
  } catch {
    throw new ApiError('The service returned an invalid response.', response.status, 'INVALID_RESPONSE')
  }
}
