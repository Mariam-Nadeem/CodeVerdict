import { createContext, useContext } from 'react'

export type UserRole = 'Admin' | 'Teacher' | 'Student'
export type AuthenticatedUser = { id: string; email: string; role: UserRole }
export type SessionState =
  | { status: 'loading' }
  | { status: 'signedOut' }
  | { status: 'unavailable'; message: string }
  | { status: 'authenticated'; user: AuthenticatedUser }

export type SessionContextValue = { state: SessionState; refresh: () => Promise<SessionState> }
export const SessionContext = createContext<SessionContextValue | null>(null)

export async function runAuthRequestAndRefresh(
  request: () => Promise<unknown>,
  refresh: () => Promise<SessionState>,
) {
  await request()
  return refresh()
}

export function signInPath(role: UserRole) {
  return role === 'Admin' ? '/auth/admin-login' : '/auth/login'
}

export function dashboardHomePath(role: UserRole) {
  if (role === 'Admin') return '/admin/overview'
  if (role === 'Teacher') return '/teacher/problems'
  return '/student/tests'
}

export function useSession() {
  const context = useContext(SessionContext)
  if (!context) throw new Error('useSession must be used inside SessionProvider')
  return context
}

// Leave an authorized deep link (including search and fragment) untouched.
export function sessionRedirect(state: SessionState, requiredRole?: UserRole) {
  if (state.status === 'signedOut' && requiredRole) return signInPath(requiredRole)
  if (state.status === 'authenticated' && state.user.role !== requiredRole) {
    return dashboardHomePath(state.user.role)
  }
  return null
}
