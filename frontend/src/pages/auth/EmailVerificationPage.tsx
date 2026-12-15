import { Link } from 'react-router-dom'
import { AuthPage } from '../../components/auth/AuthPage'
import { AuthSubmitButton } from '../../components/auth/AuthSubmitButton'
import { useUnconnectedAuthForm } from '../../components/auth/useUnconnectedAuthForm'
import { tokenError } from '../../components/auth/authValidation'
import { useUrlFragmentToken } from '../../components/auth/useUrlFragmentToken'
import { AuthFeedback } from '../../components/auth/AuthFeedback'

export function EmailVerificationPage() {
  const token = useUrlFragmentToken()
  const form = useUnconnectedAuthForm((values) => ({ token: tokenError(values.token) }))
  return <AuthPage title="Verify your email" description="Use the verification link sent to your email address." feedback={form.feedback}>
    {!tokenError(token) ? <form className="auth-form" noValidate onSubmit={form.onSubmit} onInput={form.clearFeedback}>
      <input type="hidden" name="token" value={token} readOnly />
      <p className="auth-form__intro">The link is ready. Email verification will be available when the service is connected.</p>
      <AuthSubmitButton>Verify email</AuthSubmitButton>
    </form> : <AuthFeedback feedback={{ tone: 'error', message: 'This verification link is missing or invalid. Open the complete link from your email.' }} />}
    <nav className="auth-links" aria-label="Other account options"><Link className="text-link" to="/auth/login">Continue to sign in</Link></nav>
  </AuthPage>
}
