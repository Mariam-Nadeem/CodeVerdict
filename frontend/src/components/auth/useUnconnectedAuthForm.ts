import { useState, type FormEventHandler } from 'react'
import type { AuthFieldErrors, AuthValidator } from './authValidation'
import type { AuthFeedbackState } from './AuthFeedback'

export function useUnconnectedAuthForm(validate: AuthValidator) {
  const [errors, setErrors] = useState<AuthFieldErrors>({})
  const [feedback, setFeedback] = useState<AuthFeedbackState | null>(null)

  const onSubmit: FormEventHandler<HTMLFormElement> = (event) => {
    event.preventDefault()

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

    setFeedback({
      tone: 'unavailable',
      message: 'Authentication is not connected yet. Nothing was sent or changed.',
    })
  }

  const clearFeedback = () => setFeedback(null)

  return { errors, feedback, onSubmit, clearFeedback }
}
