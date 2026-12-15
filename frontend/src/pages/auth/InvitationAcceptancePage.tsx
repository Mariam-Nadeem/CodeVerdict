import { Link } from 'react-router-dom'
import { AuthField } from '../../components/auth/AuthField'
import { AuthFeedback } from '../../components/auth/AuthFeedback'
import { AuthPage } from '../../components/auth/AuthPage'
import { AuthSubmitButton } from '../../components/auth/AuthSubmitButton'
import { useUnconnectedAuthForm } from '../../components/auth/useUnconnectedAuthForm'
import { matchingPasswordError, newPasswordError, tokenError } from '../../components/auth/authValidation'
import { useUrlFragmentToken } from '../../components/auth/useUrlFragmentToken'

export function InvitationAcceptancePage() {
  const token = useUrlFragmentToken()
  const form = useUnconnectedAuthForm((values) => ({
    token: tokenError(values.token),
    password: newPasswordError(values.password),
    confirmPassword: matchingPasswordError(values.password, values.confirmPassword),
  }))
  const validToken = !tokenError(token)
  return <AuthPage title="Accept your invitation" description="Set a password to activate the account associated with your invitation." feedback={form.feedback}>
    {validToken ? <form className="auth-form" noValidate onSubmit={form.onSubmit} onInput={form.clearFeedback}>
      <input type="hidden" name="token" value={token} readOnly />
      <AuthField label="Password" name="password" type="password" autoComplete="new-password" required hint="Use 15–128 characters, including at least one non-whitespace character." error={form.errors.password} />
      <AuthField label="Confirm password" name="confirmPassword" type="password" autoComplete="new-password" required error={form.errors.confirmPassword} />
      <AuthSubmitButton>Accept invitation</AuthSubmitButton>
    </form> : <AuthFeedback feedback={{ tone: 'error', message: 'This invitation link is missing or invalid. Open the complete link from your invitation email.' }} />}
    <nav className="auth-links" aria-label="Other account options"><Link className="text-link" to="/auth/login">Go to sign in</Link></nav>
  </AuthPage>
}
