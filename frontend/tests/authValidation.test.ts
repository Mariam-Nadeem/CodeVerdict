import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  emailError,
  loginPasswordError,
  matchingPasswordError,
  newPasswordError,
  tokenError,
} from '../src/components/auth/authValidation.ts'

describe('authentication form validation', () => {
  it('rejects empty email and accepts a valid address', () => {
    assert.equal(emailError(''), 'Enter your email address.')
    assert.equal(emailError('student@example.edu'), undefined)
  })

  it('rejects malformed and overlong email addresses', () => {
    assert.equal(emailError('not-an-email'), 'Enter a valid email address.')
    assert.equal(emailError(`${'a'.repeat(243)}@example.edu`), 'Email addresses can be at most 254 characters.')
  })

  it('requires a nonempty login password and enforces the maximum length', () => {
    assert.equal(loginPasswordError(''), 'Enter your password.')
    assert.equal(loginPasswordError('x'.repeat(129)), 'Passwords can be at most 128 characters.')
    assert.equal(loginPasswordError('short login password'), undefined)
  })

  it('enforces new-password length, non-whitespace content, and null exclusion', () => {
    assert.equal(newPasswordError('short'), 'Use 15 to 128 characters.')
    assert.equal(newPasswordError('               '), 'Password must contain a non-whitespace character and no null characters.')
    assert.equal(newPasswordError(`valid-password-\0`), 'Password must contain a non-whitespace character and no null characters.')
    assert.equal(newPasswordError('x'.repeat(129)), 'Use 15 to 128 characters.')
    assert.equal(newPasswordError('valid-password-123'), undefined)
  })

  it('requires confirmation and rejects a password mismatch', () => {
    assert.equal(matchingPasswordError('same password', ''), 'Confirm your password.')
    assert.equal(matchingPasswordError('first password', 'second password'), 'Passwords do not match.')
    assert.equal(matchingPasswordError('same password', 'same password'), undefined)
  })

  it('rejects missing, malformed, and non-43-character tokens', () => {
    assert.equal(tokenError(''), 'This link is missing a valid token.')
    assert.equal(tokenError('not-a-token'), 'This link is missing a valid token.')
    assert.equal(tokenError('a'.repeat(42)), 'This link is missing a valid token.')
    assert.equal(tokenError('a'.repeat(43)), undefined)
  })
})
