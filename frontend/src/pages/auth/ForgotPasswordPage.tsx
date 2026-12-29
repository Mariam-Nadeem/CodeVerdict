import { Link } from 'react-router-dom'
import { AuthField } from '../../components/auth/AuthField'
import { AuthPage } from '../../components/auth/AuthPage'
import { AuthSubmitButton } from '../../components/auth/AuthSubmitButton'
import { useAuthRequest } from '../../components/auth/useAuthRequest'
import { requestPasswordReset } from '../../api/authRequests'
import { emailError } from '../../components/auth/authValidation'

export function ForgotPasswordPage() {
  const form = useAuthRequest(
    'forgot',
    (values) => ({ email: emailError(values.email) }),
    (values, signal) => requestPasswordReset({ email: values.email.trim() }, signal),
    'If this address is eligible for recovery, a password reset email will be sent.',
  )
  return <AuthPage title="Reset your password" description="Enter your account email to request a password reset." feedback={form.feedback}>
    <form className="auth-form" noValidate onSubmit={form.onSubmit} onInput={form.clearFeedback}>
      <AuthField label="Email address" name="email" type="email" autoComplete="email" required error={form.errors.email} />
      <AuthSubmitButton loading={form.isSubmitting}>Request reset link</AuthSubmitButton>
    </form>
    <nav className="auth-links" aria-label="Other account options"><Link className="text-link" to="/auth/login">Teacher / Student sign in</Link>
      <Link className="text-link" to="/auth/admin-login">Admin sign in</Link></nav>
  </AuthPage>
}
