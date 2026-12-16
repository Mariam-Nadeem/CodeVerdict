import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { ApiError, apiGet } from '../api/client'
import { SessionContext, type AuthenticatedUser, type SessionState } from './session'

function isAuthenticatedUser(value: unknown): value is AuthenticatedUser {
  if (typeof value !== 'object' || value === null) return false
  const candidate = value as Record<string, unknown>
  return typeof candidate.id === 'string'
    && typeof candidate.email === 'string'
    && (candidate.role === 'Admin' || candidate.role === 'Teacher' || candidate.role === 'Student')
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [generation, setGeneration] = useState(0)
  const [state, setState] = useState<SessionState>({ status: 'loading' })
  const refresh = useCallback(() => {
    setState({ status: 'loading' })
    setGeneration((current) => current + 1)
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    apiGet<unknown>('/me', controller.signal).then((data) => {
      if (!isAuthenticatedUser(data)) {
        setState({ status: 'unavailable', message: 'The session service returned an unexpected response.' })
        return
      }
      setState({ status: 'authenticated', user: data })
    }).catch((error: unknown) => {
      if (error instanceof DOMException && error.name === 'AbortError') return
      if (error instanceof ApiError && error.status === 401) {
        setState({ status: 'signedOut' })
      } else {
        setState({
          status: 'unavailable',
          message: error instanceof Error ? error.message : 'Session status is unavailable.',
        })
      }
    })
    return () => controller.abort()
  }, [generation])

  const value = useMemo(() => ({ state, refresh }), [state, refresh])
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}
