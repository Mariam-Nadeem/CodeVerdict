export type AuthValues = Record<string, string>
export type AuthFieldErrors = Record<string, string>
export type AuthValidator = (values: AuthValues) => Record<string, string | undefined>

const emailPattern = /^[a-z0-9_+%-]+(?:\.[a-z0-9_+%-]+)*@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i
const tokenPattern = /^[\w-]{43}$/

export function emailError(value: string) {
  if (!value.trim()) return 'Enter your email address.'
  if (value.length > 254) return 'Email addresses can be at most 254 characters.'
  if (!emailPattern.test(value.trim())) return 'Enter a valid email address.'
  return undefined
}

export function loginPasswordError(value: string) {
  if (!value) return 'Enter your password.'
  if (value.length > 128) return 'Passwords can be at most 128 characters.'
  return undefined
}

export function newPasswordError(value: string) {
  if (value.length < 15 || value.length > 128) {
    return 'Use 15 to 128 characters.'
  }
  if (!value.trim() || value.includes('\0')) {
    return 'Password must contain a non-whitespace character and no null characters.'
  }
  return undefined
}

export function tokenError(value: string) {
  if (!tokenPattern.test(value)) return 'This link is missing a valid token.'
  return undefined
}

export function matchingPasswordError(password: string, confirmation: string) {
  if (!confirmation) return 'Confirm your password.'
  if (password !== confirmation) return 'Passwords do not match.'
  return undefined
}
