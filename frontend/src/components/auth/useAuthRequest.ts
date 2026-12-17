import { useEffect, useRef, useState, type FormEventHandler } from 'react'
import { useNavigate } from 'react-router-dom'
import { ApiError } from '../../api/client'
import { runAuthRequestAndRefresh, type SessionState } from '../../auth/session'
import type { AuthFieldErrors, AuthValidator } from './authValidation'
import type { AuthFeedbackState } from './AuthFeedback'
import { useSession } from '../../auth/session'

export type AuthRequest = (values: Record<string, string>, signal: AbortSignal) => Promise<unknown>
export type AuthRequestCompletion = (session: SessionState) => {
  message?: string
  redirectTo?: string
} | void

function errorFeedback(error: unknown): AuthFeedbackState {
  if (error instanceof ApiError) {
    if (error.status === 0 || error.status >= 500) {
      return { tone: 'unavailable', message: error.message }
    }
    if (error.status === 429) {
      const retryAfterSeconds = error.retryAfter && /^\d+$/.test(error.retryAfter)
        ? Number(error.retryAfter)
        : null
      return {
        tone: 'error',
        message: retryAfterSeconds
          ? `Too many attempts. Try again in ${retryAfterSeconds} seconds.`
          : 'Too many attempts. Please wait before trying again.',
      }
    }
    return { tone: 'error', message: error.message }
  }
  return { tone: 'error', message: 'The request could not be completed. Please try again.' }
}

export function useAuthRequest(
  validate: AuthValidator,
  request: AuthRequest,
  successMessage: string,
  onComplete?: AuthRequestCompletion,
) {
  const { refresh } = useSession()
  const navigate = useNavigate()
  const [errors, setErrors] = useState<AuthFieldErrors>({})
  const [feedback, setFeedback] = useState<AuthFeedbackState | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const requestInProgress = useRef(false)
  const mounted = useRef(false)
  const controllerRef = useRef<AbortController | null>(null)

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      controllerRef.current?.abort()
    }
  }, [])

  const onSubmit: FormEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault()
    if (requestInProgress.current) return

    const values: Record<string, string> = {}
    new FormData(event.currentTarget).forEach((value, key) => {
      if (typeof value === 'string') values[key] = value
    })
    const nextErrors = Object.fromEntries(
      Object.entries(validate(values)).filter((entry): entry is [string, string] => Boolean(entry[1])),
    )
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      setFeedback(null)
      return
    }

    requestInProgress.current = true
    const controller = new AbortController()
    controllerRef.current = controller
    setIsSubmitting(true)
    setFeedback({ tone: 'loading', message: 'Contacting CodeVerdict securely…' })
    try {
      const session = await runAuthRequestAndRefresh(() => request(values, controller.signal), refresh)
      const completion = onComplete?.(session)
      if (completion?.redirectTo) {
        navigate(completion.redirectTo, { replace: true })
        return
      }
      setFeedback({ tone: 'success', message: completion?.message ?? successMessage })
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
      if (mounted.current) setFeedback(errorFeedback(error))
    } finally {
      requestInProgress.current = false
      controllerRef.current = null
      if (mounted.current) setIsSubmitting(false)
    }
  }

  const clearFeedback = () => {
    if (!requestInProgress.current) setFeedback(null)
  }

  return { errors, feedback, isSubmitting, onSubmit, clearFeedback }
}
