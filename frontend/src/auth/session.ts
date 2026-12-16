import { createContext, useContext } from 'react'

export type UserRole = 'Admin' | 'Teacher' | 'Student'
export type AuthenticatedUser = { id: string; email: string; role: UserRole }
export type SessionState =
  | { status: 'loading' }
  | { status: 'signedOut' }
  | { status: 'unavailable'; message: string }
  | { status: 'authenticated'; user: AuthenticatedUser }

export type SessionContextValue = { state: SessionState; refresh: () => void }
export const SessionContext = createContext<SessionContextValue | null>(null)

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
