import { Link } from 'react-router-dom'
import { AuthField } from '../../components/auth/AuthField'
import { AuthFeedback } from '../../components/auth/AuthFeedback'
import { AuthPage } from '../../components/auth/AuthPage'
import { AuthSubmitButton } from '../../components/auth/AuthSubmitButton'
import { useAuthRequest } from '../../components/auth/useAuthRequest'
import { confirmPasswordReset } from '../../api/authRequests'
import { matchingPasswordError, newPasswordError, tokenError } from '../../components/auth/authValidation'
import { useUrlFragmentToken } from '../../components/auth/useUrlFragmentToken'

export function ResetPasswordPage() {
  const token = useUrlFragmentToken()
  const form = useAuthRequest(
    (values) => ({
      token: tokenError(values.token),
      password: newPasswordError(values.password),
      confirmPassword: matchingPasswordError(values.password, values.confirmPassword),
    }),
    (values, signal) => confirmPasswordReset({ token: values.token, newPassword: values.password }, signal),
    'Your password has been reset. You can now sign in with your new password.',
  )
  const validToken = !tokenError(token)
  return <AuthPage title="Choose a new password" description="Enter and confirm a new password for your account." feedback={form.feedback}>
    {validToken ? <form className="auth-form" noValidate onSubmit={form.onSubmit} onInput={form.clearFeedback}>
      <input type="hidden" name="token" value={token} readOnly />
      <AuthField label="New password" name="password" type="password" autoComplete="new-password" required hint="Use 15–128 characters, including at least one non-whitespace character." error={form.errors.password} />
      <AuthField label="Confirm new password" name="confirmPassword" type="password" autoComplete="new-password" required error={form.errors.confirmPassword} />
      <AuthSubmitButton loading={form.isSubmitting}>Reset password</AuthSubmitButton>
    </form> : <AuthFeedback feedback={{ tone: 'error', message: 'This reset link is missing or invalid. Request a new password reset link.' }} />}
    <nav className="auth-links" aria-label="Other account options">
      <Link className="text-link" to="/auth/forgot-password">Request another reset link</Link>
      <Link className="text-link" to="/auth/login">Back to sign in</Link>
    </nav>
  </AuthPage>
}
