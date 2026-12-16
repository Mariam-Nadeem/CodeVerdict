import { useEffect, useState } from 'react'
import { ApiError, apiGet } from './client'

export type RemoteState<T> =
  | { status: 'loading' }
  | { status: 'unavailable'; message: string }
  | { status: 'loaded'; data: T }

export function useApiResource<T>(path: string, parse: (value: unknown) => T): RemoteState<T> {
  const [state, setState] = useState<RemoteState<T>>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()
    apiGet<unknown>(path, controller.signal).then((payload) => {
      try {
        setState({ status: 'loaded', data: parse(payload) })
      } catch (error) {
        setState({
          status: 'unavailable',
          message: error instanceof Error ? error.message : 'The service response is not supported.',
        })
      }
    }).catch((error: unknown) => {
      if (error instanceof DOMException && error.name === 'AbortError') return
      setState({
        status: 'unavailable',
        message: error instanceof ApiError ? error.message : 'The requested data is unavailable.',
      })
    })
    return () => controller.abort()
  }, [path, parse])

  return state
}
