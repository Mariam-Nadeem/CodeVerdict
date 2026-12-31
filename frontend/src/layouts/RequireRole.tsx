import { Navigate } from 'react-router-dom'
import { Fragment, type ReactNode } from 'react'
import { sessionRedirect, useSession, type UserRole } from '../auth/session'
import { Card } from '../components/ui/Card'

export function RequireRole({ role, children }: { role: UserRole; children: ReactNode }) {
  const { state, refresh } = useSession()

  if (state.status === 'loading') {
    return <div aria-live="polite" className="route-session-state"><Card><p>Checking your CodeVerdict session…</p></Card></div>
  }
  if (state.status === 'unavailable') {
    return <div className="route-session-state"><Card role="alert"><h1>Workspace unavailable</h1><p>{state.message}</p><button onClick={() => void refresh()}>Check session again</button></Card></div>
  }
  const redirect = sessionRedirect(state, role)
  if (redirect) return <Navigate replace to={redirect} />
  if (state.status !== 'authenticated') return null
  return <Fragment key={state.user.id}>{children}</Fragment>
}
