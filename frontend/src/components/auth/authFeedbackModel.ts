import { ApiError } from '../../api/client.ts'

export type AuthOperation = 'login' | 'adminLogin' | 'register' | 'invite' |
  'verify' | 'resend' | 'forgot' | 'reset' | 'logout' | 'session'

export function completesOneTimeAction(operation: AuthOperation) {
  return operation === 'invite' || operation === 'verify' || operation === 'reset'
}

export function authSubmissionState(operation: AuthOperation, succeeded: boolean) {
  return succeeded && completesOneTimeAction(operation) ? 'complete' : 'ready'
}

export function authErrorFeedback(error: unknown, operation: AuthOperation): { tone: 'error' | 'unavailable'; message: string } {
  const fail = (message: string, tone: 'error' | 'unavailable' = 'error') => ({ tone, message })
  if (!(error instanceof ApiError)) return fail('An unexpected error occurred. Please try again.')
  const { code, status, retryAfter } = error
  if (code === 'INVALID_RESPONSE') return fail('The authentication service returned an unexpected response. The action could not be confirmed.', 'unavailable')
  if (code === 'NETWORK_UNAVAILABLE' || status === 0) return fail('CodeVerdict could not be reached. Check your connection and try again.', 'unavailable')
  if (status === 401 && code === 'INVALID_CREDENTIALS') {
    return fail(operation === 'adminLogin'
      ? 'Sign-in failed. Check your email and password. Use this page for Admin accounts only.'
      : 'Sign-in failed. Check your email and password. Admins use the separate Admin sign-in page.')
  }
  if (code === 'ADMIN_LOGIN_REQUIRED' || code === 'ADMIN_ROLE_REQUIRED') {
    return fail('The session was not confirmed for this portal. Use Admin sign-in for Admin accounts and regular sign-in for Teacher or Student accounts.')
  }
  if (status === 422 && code === 'INVALID_TOKEN') {
    const next = operation === 'invite' ? 'Ask an administrator for another invitation.'
      : operation === 'verify' ? 'Request another verification email below.'
        : 'Request a new password reset link.'
    return fail('This link is no longer usable. ' + next)
  }
  if (status === 401) return fail('Your session is no longer active. Sign in and try again.')
  if ((status === 403 && code === 'CSRF') || code === 'CSRF_UNAVAILABLE') {
    return fail('The security check could not be confirmed. Reopen CodeVerdict at its configured HTTPS address and try again.')
  }
  if (status === 403) return fail('Your account does not have permission to complete this action.')
  if (status === 429) {
    const seconds = retryAfter && /^\d+$/.test(retryAfter) ? Number(retryAfter) : 0
    return fail(Number.isSafeInteger(seconds) && seconds > 0
      ? `Too many attempts. Try again in ${seconds} seconds.`
      : 'Too many attempts. Wait before trying again.')
  }
  if (status === 503 && code === 'MAIL_UNAVAILABLE') return fail('Email delivery is temporarily unavailable. Try again later.', 'unavailable')
  if (code === 'SESSION_UNAVAILABLE') return fail('The session service could not confirm sign-in. Reload the page to check your session before retrying.', 'unavailable')
  if (status === 422 && code === 'VALIDATION') return fail('Review the form and make sure it meets the listed requirements.')
  if (status === 400 && code === 'MALFORMED') return fail('The service could not read the request. Reload the page and try again.')
  if (status === 413 && code === 'TOO_LARGE') return fail('The request is too large. Check the field limits and try again.')
  if (status >= 500) return fail('The authentication service is temporarily unavailable. Try again later.', 'unavailable')
  return fail('The authentication action could not be completed. Reload the page and try again.')
}
