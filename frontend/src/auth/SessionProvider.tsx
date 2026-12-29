import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ApiError, apiGetWithStatus } from '../api/client'
import { authErrorFeedback } from '../components/auth/authFeedbackModel'
import { SessionContext, type AuthenticatedUser, type SessionState } from './session'

function isAuthenticatedUser(value: unknown): value is AuthenticatedUser {
  if (typeof value !== 'object' || value === null) return false
  const candidate = value as Record<string, unknown>
  return typeof candidate.id === 'string'
    && typeof candidate.email === 'string'
    && (candidate.role === 'Admin' || candidate.role === 'Teacher' || candidate.role === 'Student')
}

async function readSession(signal: AbortSignal): Promise<SessionState> {
  try {
    const { status, data } = await apiGetWithStatus<unknown>('/me', [], signal)
    return status === 200 && isAuthenticatedUser(data)
      ? { status: 'authenticated', user: data }
      : { status: 'unavailable', message: 'The session service returned an unexpected response.' }
  } catch (error: unknown) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      return { status: 'unavailable', message: 'Session refresh was interrupted.' }
    }
    if (error instanceof ApiError && error.status === 401) return { status: 'signedOut' }
    return {
      status: 'unavailable',
      message: authErrorFeedback(error, 'session').message,
    }
  }
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SessionState>({ status: 'loading' })
  const requestId = useRef(0)
  const activeController = useRef<AbortController | null>(null)

  const refresh = useCallback(async (): Promise<SessionState> => {
    const currentRequestId = ++requestId.current
    activeController.current?.abort()
    const controller = new AbortController()
    activeController.current = controller
    setState({ status: 'loading' })

    const nextState = await readSession(controller.signal)

    if (requestId.current === currentRequestId) setState(nextState)
    return nextState
  }, [])

  useEffect(() => {
    const currentRequestId = ++requestId.current
    const controller = new AbortController()
    activeController.current = controller
    void readSession(controller.signal).then((nextState) => {
      if (requestId.current !== currentRequestId) return
      activeController.current = null
      setState(nextState)
    })
    return () => {
      requestId.current += 1
      activeController.current?.abort()
      activeController.current = null
    }
  }, [refresh])

  const value = useMemo(() => ({ state, refresh }), [state, refresh])
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}
