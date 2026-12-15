import { Link } from 'react-router-dom'
import { AuthField } from '../../components/auth/AuthField'
import { AuthPage } from '../../components/auth/AuthPage'
import { AuthSubmitButton } from '../../components/auth/AuthSubmitButton'
import { useUnconnectedAuthForm } from '../../components/auth/useUnconnectedAuthForm'
import { emailError, matchingPasswordError, newPasswordError } from '../../components/auth/authValidation'

export function RegistrationPage() {
  const form = useUnconnectedAuthForm((values) => ({
    email: emailError(values.email),
    password: newPasswordError(values.password),
    confirmPassword: matchingPasswordError(values.password, values.confirmPassword),
  }))
  return <AuthPage title="Create a student account" description="Register with your university email to get started." feedback={form.feedback}>
    <form className="auth-form" noValidate onSubmit={form.onSubmit} onInput={form.clearFeedback}>
      <AuthField label="University email" name="email" type="email" autoComplete="email" required error={form.errors.email} />
      <AuthField label="Password" name="password" type="password" autoComplete="new-password" required hint="Use 15–128 characters, including at least one non-whitespace character." error={form.errors.password} />
      <AuthField label="Confirm password" name="confirmPassword" type="password" autoComplete="new-password" required error={form.errors.confirmPassword} />
      <AuthSubmitButton>Create account</AuthSubmitButton>
    </form>
    <nav className="auth-links" aria-label="Other account options"><span>Already registered? <Link className="text-link" to="/auth/login">Sign in</Link></span></nav>
  </AuthPage>
}
