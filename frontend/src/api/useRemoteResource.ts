import { useCallback, useEffect, useState } from 'react'
import { ApiError, apiGet, isExpiredSessionResponse } from './client'
import { useSession } from '../auth/session'

export type RemoteResource<T> =
  | { status: 'loading' }
  | { status: 'loaded'; data: T }
  | { status: 'unavailable' | 'error'; message: string; code?: string; httpStatus?: number }

export function useRemoteResource<T>(path: string, parse: (value: unknown) => T) {
  const { refresh: refreshSession } = useSession()
  const [state, setState] = useState<RemoteResource<T>>({ status: 'loading' })
  const [revision, setRevision] = useState(0)
  const refresh = useCallback(() => {
    setState({ status: 'loading' })
    setRevision((current) => current + 1)
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    apiGet<unknown>(path, controller.signal).then((payload) => {
      try {
        setState({ status: 'loaded', data: parse(payload) })
      } catch (error) {
        setState({ status: 'error', message: error instanceof Error ? error.message : 'The service response is not supported.' })
      }
    }).catch((error: unknown) => {
      if (error instanceof DOMException && error.name === 'AbortError') return
      if (isExpiredSessionResponse(error)) void refreshSession()
      setState({
        status: error instanceof ApiError && (error.status === 0 || error.status === 503) ? 'unavailable' : 'error',
        message: error instanceof ApiError ? error.message : 'The service request failed.',
        ...(error instanceof ApiError ? { code: error.code, httpStatus: error.status } : {}),
      })
    })
    return () => controller.abort()
  }, [path, parse, refreshSession, revision])

  return { state, refresh }
}

export function useRemoteLoader<T>(key: string, load: (key: string, signal: AbortSignal) => Promise<T>) {
  const { refresh: refreshSession } = useSession()
  const [state, setState] = useState<RemoteResource<T>>({ status: 'loading' })
  const [revision, setRevision] = useState(0)
  const refresh = useCallback(() => {
    setState({ status: 'loading' })
    setRevision((current) => current + 1)
  }, [])
  useEffect(() => {
    const controller = new AbortController()
    load(key, controller.signal).then((data) => setState({ status: 'loaded', data })).catch((error: unknown) => {
      if (error instanceof DOMException && error.name === 'AbortError') return
      if (isExpiredSessionResponse(error)) void refreshSession()
      setState({
        status: error instanceof ApiError && (error.status === 0 || error.status === 503) ? 'unavailable' : 'error',
        message: error instanceof Error ? error.message : 'The service request failed.',
        ...(error instanceof ApiError ? { code: error.code, httpStatus: error.status } : {}),
      })
    })
    return () => controller.abort()
  }, [key, load, refreshSession, revision])
  return { state, refresh }
}
