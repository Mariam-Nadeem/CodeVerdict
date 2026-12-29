import { Link } from 'react-router-dom'
import { AuthField } from '../../components/auth/AuthField'
import { AuthPage } from '../../components/auth/AuthPage'
import { AuthSubmitButton } from '../../components/auth/AuthSubmitButton'
import { useAuthRequest } from '../../components/auth/useAuthRequest'
import { createSession } from '../../api/authRequests'
import { ApiError } from '../../api/client'
import { dashboardHomePath } from '../../auth/session'
import { emailError, loginPasswordError } from '../../components/auth/authValidation'

export function LoginPage() {
  const form = useAuthRequest(
    'login',
    (values) => ({ email: emailError(values.email), password: loginPasswordError(values.password) }),
    (values, signal) => createSession({ email: values.email.trim(), password: values.password }, signal),
    '',
    (session) => {
      if (session.status !== 'authenticated') {
        throw new ApiError('Sign-in could not be confirmed by the session service.', 503, 'SESSION_UNAVAILABLE')
      }
      if (session.user.role === 'Admin') {
        throw new ApiError('Use the administrator sign-in page for this account.', 403, 'ADMIN_LOGIN_REQUIRED')
      }
      return { redirectTo: dashboardHomePath(session.user.role) }
    },
  )
  return <AuthPage className="auth-page--login" title="Welcome back" description="Sign in to continue to your CodeVerdict workspace." feedback={form.feedback}>
    <form className="auth-form" noValidate onSubmit={form.onSubmit} onInput={form.clearFeedback}>
      <AuthField label="Email address" name="email" type="email" autoComplete="username" required error={form.errors.email} />
      <AuthField label="Password" name="password" type="password" autoComplete="current-password" required error={form.errors.password} />
      <div className="auth-inline-link"><Link className="text-link" to="/auth/forgot-password">Forgot password?</Link></div>
      <AuthSubmitButton loading={form.isSubmitting}>Sign in</AuthSubmitButton>
    </form>
    <nav className="auth-links" aria-label="Other account options">
      <span>Student? <Link className="text-link" to="/auth/register">Create an account</Link></span>
      <Link className="text-link" to="/auth/admin-login">Admin sign in</Link>
    </nav>
  </AuthPage>
}
