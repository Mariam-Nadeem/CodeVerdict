import { useEffect, useRef, useState, type FormEventHandler } from 'react'
import { useNavigate } from 'react-router-dom'
import { authErrorFeedback, authSubmissionState, type AuthOperation } from './authFeedbackModel'
import { runAuthRequestAndRefresh, type SessionState } from '../../auth/session'
import type { AuthFieldErrors, AuthValidator } from './authValidation'
import type { AuthFeedbackState } from './AuthFeedback'
import { useSession } from '../../auth/session'

export type AuthRequest = (values: Record<string, string>, signal: AbortSignal) => Promise<unknown>
export type AuthRequestCompletion = (session: SessionState) => {
  message?: string
  redirectTo?: string
} | void

export function useAuthRequest(
  operation: AuthOperation,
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
  const [completed, setCompleted] = useState(false)
  const completedRef = useRef(false)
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
    if (requestInProgress.current || completedRef.current) return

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
      let completion: ReturnType<AuthRequestCompletion> = undefined
      if (onComplete) {
        const session = await runAuthRequestAndRefresh(() => request(values, controller.signal), refresh)
        if (!mounted.current) return
        completion = onComplete(session)
      } else {
        await request(values, controller.signal)
      }
      if (!mounted.current) return
      if (authSubmissionState(operation, true) === 'complete') {
        completedRef.current = true
        setCompleted(true)
        void refresh()
      }
      if (completion?.redirectTo) {
        navigate(completion.redirectTo, { replace: true })
        return
      }
      setFeedback({ tone: 'success', message: completion?.message ?? successMessage })
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
      if (mounted.current) setFeedback(authErrorFeedback(error, operation))
    } finally {
      requestInProgress.current = false
      controllerRef.current = null
      if (mounted.current) setIsSubmitting(false)
    }
  }

  const clearFeedback = () => {
    if (!requestInProgress.current && !completedRef.current) setFeedback(null)
  }

  return { completed, errors, feedback, isSubmitting, onSubmit, clearFeedback }
}
