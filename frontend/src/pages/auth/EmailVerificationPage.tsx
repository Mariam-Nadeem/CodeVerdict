import { Link } from 'react-router-dom'
import { AuthPage } from '../../components/auth/AuthPage'
import { AuthField } from '../../components/auth/AuthField'
import { AuthSubmitButton } from '../../components/auth/AuthSubmitButton'
import { useAuthRequest } from '../../components/auth/useAuthRequest'
import { confirmEmailVerification, requestEmailVerification } from '../../api/authRequests'
import { emailError, tokenError } from '../../components/auth/authValidation'
import { useUrlFragmentToken } from '../../components/auth/useUrlFragmentToken'
import { AuthFeedback } from '../../components/auth/AuthFeedback'

export function EmailVerificationPage() {
  const { token, revision } = useUrlFragmentToken()
  return <EmailVerificationForm key={revision} token={token} />
}

function EmailVerificationForm({ token }: { token: string }) {
  const form = useAuthRequest(
    'verify',
    (values) => ({ token: tokenError(values.token) }),
    (values, signal) => confirmEmailVerification({ token: values.token }, signal),
    'Your email has been verified. You can now sign in.',
  )
  const resendForm = useAuthRequest(
    'resend',
    (values) => ({ email: emailError(values.email) }),
    (values, signal) => requestEmailVerification({ email: values.email.trim() }, signal),
    'If this address needs verification, a verification email will be sent shortly.',
  )
  return <AuthPage title="Verify your email" description="Use the verification link sent to your email address." feedback={form.feedback}>
    {form.completed ? null : !tokenError(token) ? <form className="auth-form" noValidate onSubmit={form.onSubmit} onInput={form.clearFeedback}>
      <input type="hidden" name="token" value={token} readOnly />
      <p className="auth-form__intro">The link is ready. Continue to verify your email address.</p>
      <AuthSubmitButton loading={form.isSubmitting}>Verify email</AuthSubmitButton>
    </form> : <AuthFeedback feedback={{ tone: 'error', message: 'This verification link is missing or invalid. Open the complete link from your email.' }} />}
    {!form.completed ? <form className="auth-form auth-form--secondary" noValidate onSubmit={resendForm.onSubmit} onInput={resendForm.clearFeedback}>
      <p className="auth-form__intro">Need another verification email?</p>
      <AuthField label="Email address" name="email" type="email" autoComplete="email" required error={resendForm.errors.email} />
      <AuthSubmitButton loading={resendForm.isSubmitting} variant="secondary">Resend verification email</AuthSubmitButton>
      {resendForm.feedback ? <AuthFeedback feedback={resendForm.feedback} /> : null}
    </form> : null}
    <nav className="auth-links" aria-label="Other account options"><Link className="text-link" to="/auth/login">Continue to sign in</Link></nav>
  </AuthPage>
}
