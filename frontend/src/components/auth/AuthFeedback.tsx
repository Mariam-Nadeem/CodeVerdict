export type AuthFeedbackTone =
  | 'info'
  | 'success'
  | 'error'
  | 'loading'
  | 'unavailable'

export type AuthFeedbackState = {
  tone: AuthFeedbackTone
  message: string
}

type AuthFeedbackProps = {
  feedback: AuthFeedbackState
}

export function AuthFeedback({ feedback }: AuthFeedbackProps) {
  const isError = feedback.tone === 'error' || feedback.tone === 'unavailable'

  return (
    <div
      aria-live={isError ? 'assertive' : 'polite'}
      className={`auth-feedback auth-feedback--${feedback.tone}`}
      role={isError ? 'alert' : 'status'}
    >
      {feedback.tone === 'loading' ? (
        <span aria-hidden="true" className="auth-spinner" />
      ) : null}
      <span>{feedback.message}</span>
    </div>
  )
}
