import { Link } from 'react-router-dom'
import { AuthField } from '../../components/auth/AuthField'
import { AuthPage } from '../../components/auth/AuthPage'
import { AuthSubmitButton } from '../../components/auth/AuthSubmitButton'
import { useUnconnectedAuthForm } from '../../components/auth/useUnconnectedAuthForm'
import { emailError, loginPasswordError } from '../../components/auth/authValidation'

export function AdminLoginPage() {
  const form = useUnconnectedAuthForm((values) => ({
    email: emailError(values.email),
    password: loginPasswordError(values.password),
  }))
  return <AuthPage title="Administrator sign in" description="Use your administrator account to access platform controls." feedback={form.feedback}>
    <form className="auth-form" noValidate onSubmit={form.onSubmit} onInput={form.clearFeedback}>
      <AuthField label="Email address" name="email" type="email" autoComplete="username" required error={form.errors.email} />
      <AuthField label="Password" name="password" type="password" autoComplete="current-password" required error={form.errors.password} />
      <div className="auth-inline-link"><Link className="text-link" to="/auth/forgot-password">Forgot password?</Link></div>
      <AuthSubmitButton>Sign in as Admin</AuthSubmitButton>
    </form>
    <nav className="auth-links" aria-label="Other account options"><Link className="text-link" to="/auth/login">Student / Teacher sign in</Link></nav>
  </AuthPage>
}
