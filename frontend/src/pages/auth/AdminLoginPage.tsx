import { Link } from 'react-router-dom'
import { AuthField } from '../../components/auth/AuthField'
import { AuthPage } from '../../components/auth/AuthPage'
import { AuthSubmitButton } from '../../components/auth/AuthSubmitButton'
import { useAuthRequest } from '../../components/auth/useAuthRequest'
import { createAdminSession } from '../../api/authRequests'
import { ApiError } from '../../api/client'
import { dashboardHomePath } from '../../auth/session'
import { emailError, loginPasswordError } from '../../components/auth/authValidation'

export function AdminLoginPage() {
  const form = useAuthRequest(
    'adminLogin',
    (values) => ({ email: emailError(values.email), password: loginPasswordError(values.password) }),
    (values, signal) => createAdminSession({ email: values.email.trim(), password: values.password }, signal),
    '',
    (session) => {
      if (session.status !== 'authenticated') {
        throw new ApiError('Administrator sign-in could not be confirmed by the session service.', 503, 'SESSION_UNAVAILABLE')
      }
      if (session.user.role !== 'Admin') {
        throw new ApiError('The server did not confirm an administrator session.', 403, 'ADMIN_ROLE_REQUIRED')
      }
      return { redirectTo: dashboardHomePath(session.user.role) }
    },
  )
  return <AuthPage title="Administrator sign in" description="Use your administrator account to access platform controls." feedback={form.feedback}>
    <form className="auth-form" noValidate onSubmit={form.onSubmit} onInput={form.clearFeedback}>
      <AuthField label="Email address" name="email" type="email" autoComplete="username" required error={form.errors.email} />
      <AuthField label="Password" name="password" type="password" autoComplete="current-password" required error={form.errors.password} />
      <div className="auth-inline-link"><Link className="text-link" to="/auth/forgot-password">Forgot password?</Link></div>
      <AuthSubmitButton loading={form.isSubmitting}>Sign in as Admin</AuthSubmitButton>
    </form>
    <nav className="auth-links" aria-label="Other account options"><Link className="text-link" to="/auth/login">Student / Teacher sign in</Link></nav>
  </AuthPage>
}
