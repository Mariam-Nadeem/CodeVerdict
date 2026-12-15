import { Link } from 'react-router-dom'
import { AuthField } from '../../components/auth/AuthField'
import { AuthPage } from '../../components/auth/AuthPage'
import { AuthSubmitButton } from '../../components/auth/AuthSubmitButton'
import { useUnconnectedAuthForm } from '../../components/auth/useUnconnectedAuthForm'
import { emailError } from '../../components/auth/authValidation'

export function ForgotPasswordPage() {
  const form = useUnconnectedAuthForm((values) => ({ email: emailError(values.email) }))
  return <AuthPage title="Reset your password" description="Enter your account email to request a password reset." feedback={form.feedback}>
    <form className="auth-form" noValidate onSubmit={form.onSubmit} onInput={form.clearFeedback}>
      <AuthField label="Email address" name="email" type="email" autoComplete="email" required error={form.errors.email} />
      <AuthSubmitButton>Request reset link</AuthSubmitButton>
    </form>
    <nav className="auth-links" aria-label="Other account options"><Link className="text-link" to="/auth/login">Back to sign in</Link></nav>
  </AuthPage>
}
