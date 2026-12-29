import assert from 'node:assert/strict'
import { it } from 'node:test'
import { ApiError } from '../src/api/client.ts'
import { authErrorFeedback, authSubmissionState, type AuthOperation } from '../src/components/auth/authFeedbackModel.ts'

it('maps auth errors to safe instructions using the operation, code, and status', () => {
  const cases: Array<[number, string, AuthOperation, RegExp]> = [
    [401, 'INVALID_CREDENTIALS', 'adminLogin', /Admin accounts only/],
    [401, 'INVALID_CREDENTIALS', 'login', /separate Admin/],
    [403, 'ADMIN_ROLE_REQUIRED', 'adminLogin', /this portal/],
    [422, 'INVALID_TOKEN', 'reset', /new password reset/],
    [422, 'INVALID_TOKEN', 'invite', /another invitation/],
    [422, 'INVALID_TOKEN', 'verify', /another verification/],
    [422, 'VALIDATION', 'register', /Review the form/],
    [401, 'UNAUTHENTICATED', 'logout', /session is no longer active/],
    [403, 'FORBIDDEN', 'session', /permission/],
    [403, 'CSRF', 'login', /HTTPS/],
    [503, 'CSRF_UNAVAILABLE', 'reset', /HTTPS/],
    [429, 'THROTTLED', 'forgot', /30 seconds/],
    [503, 'MAIL_UNAVAILABLE', 'forgot', /Email delivery/],
    [400, 'MALFORMED', 'login', /could not read/],
    [413, 'TOO_LARGE', 'register', /too large/],
    [0, 'NETWORK_UNAVAILABLE', 'reset', /Check your connection/],
    [502, 'OTHER', 'login', /temporarily unavailable/],
    [202, 'INVALID_RESPONSE', 'forgot', /could not be confirmed/],
  ]
  for (const [status, code, operation, expected] of cases) {
    const { message } = authErrorFeedback(new ApiError('internal detail', status, code, '30'), operation)
    assert.match(message, expected)
    assert.doesNotMatch(message, /internal detail/)
  }
  assert.doesNotMatch(authErrorFeedback(new Error('internal detail'), 'reset').message, /internal detail/)
})

it('only closes one-use forms after a confirmed successful request', () => {
  for (const operation of ['reset', 'invite', 'verify'] as const) {
    assert.equal(authSubmissionState(operation, false), 'ready')
    assert.equal(authSubmissionState(operation, true), 'complete')
  }
  for (const operation of ['resend', 'forgot', 'register', 'login', 'adminLogin'] as const) {
    assert.equal(authSubmissionState(operation, true), 'ready')
  }
})
