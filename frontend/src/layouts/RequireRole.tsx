import { Navigate } from 'react-router-dom'
import type { ReactNode } from 'react'
import { dashboardHomePath, signInPath, useSession, type UserRole } from '../auth/session'
import { Card } from '../components/ui/Card'

export function RequireRole({ role, children }: { role: UserRole; children: ReactNode }) {
  const { state } = useSession()

  if (state.status === 'loading') {
    return <div aria-live="polite" className="route-session-state"><Card><p>Checking your CodeVerdict session…</p></Card></div>
  }
  if (state.status === 'signedOut') return <Navigate replace to={signInPath(role)} />
  if (state.status === 'unavailable') {
    return <div className="route-session-state"><Card role="alert"><h1>Workspace unavailable</h1><p>{state.message}</p><p>Dashboard access is blocked until the session service responds.</p></Card></div>
  }
  if (state.user.role !== role) return <Navigate replace to={dashboardHomePath(state.user.role)} />
  return children
}
