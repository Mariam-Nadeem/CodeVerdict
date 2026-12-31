import { FilterContext } from './useWorkspaceFilter'
import { Notifications } from '../components/common/Notifications'
import { workspaceTrail } from '../routes/trail'
import { useState, type ReactNode } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { NavigationItem } from '../components/common/NavigationItem'
import type { NavigationLink } from '../routes/navigation'
import { signInPath, useSession } from '../auth/session'
import { ApiError } from '../api/client'
import { authErrorFeedback } from '../components/auth/authFeedbackModel'
import { endSession } from '../api/authRequests'
import { Button } from '../components/ui/Button'

type DashboardRole = 'Student' | 'Teacher' | 'Admin'

type DashboardLayoutProps = {
  role: DashboardRole
  navigation: NavigationLink[]
  children?: ReactNode
}

export function DashboardLayout({
  role,
  navigation,
  children,
}: DashboardLayoutProps) {
  const { state, refresh } = useSession()
  const [filters] = useState(() => new Map<string, unknown>())
  const { pathname } = useLocation()
  const { parent, label } = workspaceTrail(pathname, navigation)
  const navigate = useNavigate()
  const [signOutError, setSignOutError] = useState('')
  const [isSigningOut, setIsSigningOut] = useState(false)
  const sessionEmail = state.status === 'authenticated' ? state.user.email : ''

  async function signOut() {
    if (isSigningOut) return
    setIsSigningOut(true)
    setSignOutError('')
    try {
      await endSession()
      const session = await refresh()
      if (session.status === 'signedOut') {
        navigate(signInPath(role), { replace: true })
      } else if (session.status === 'authenticated') {
        setSignOutError('The server still reports an active session. Sign out could not be confirmed.')
      } else {
        setSignOutError(session.status === 'unavailable'
          ? session.message
          : 'Session status could not be confirmed after sign out.')
      }
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        const session = await refresh()
        if (session.status === 'signedOut') {
          navigate(signInPath(role), { replace: true })
          return
        }
      }
      setSignOutError(authErrorFeedback(error, 'logout').message)
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <Notifications><FilterContext.Provider value={filters}>
    <div className={`dashboard-shell dashboard-shell--${role.toLowerCase()}`}>
      <aside className="dashboard-sidebar">
        <Link aria-label="CodeVerdict home" className="brand" to={`/${role.toLowerCase()}`}>
          <span aria-hidden="true" className="brand__mark">CV</span>
          <span className="brand__name">CodeVerdict</span>
        </Link>

        <div className="sidebar-section">
          <p className="sidebar-section__label">{role} workspace</p>
          <nav aria-label={`${role} navigation`} className="sidebar-navigation">
            {navigation.map((item) => (
              <NavigationItem key={item.to} {...item} />
            ))}
          </nav>
        </div>
      </aside>

      <main className="dashboard-main">
        <div className="dashboard-topbar">
          <nav className="workspace-trail" aria-label="Breadcrumb">
            {parent && <Link aria-label={`Back to ${parent.label}`} to={parent.to}>← Back</Link>}
            {parent && <Link to={parent.to}>{parent.label}</Link>}
            {parent && <span aria-hidden="true">/</span>}
            <strong aria-current="page">{label}</strong>
          </nav>
          <div className="dashboard-topbar__account">
            {sessionEmail ? <span className="dashboard-topbar__email">{sessionEmail}</span> : null}
            <span className="role-badge">{role}</span>
            <Button aria-busy={isSigningOut || undefined} data-student-sign-out={role === 'Student' ? '' : undefined} disabled={isSigningOut} onClick={signOut} type="button" variant="ghost">{isSigningOut ? 'Signing out…' : 'Sign out'}</Button>
          </div>
        </div>
        {signOutError ? <p className="dashboard-signout-error" role="alert">{signOutError}</p> : null}
        <div className="dashboard-page">{children ?? <Outlet key={pathname} />}</div>
      </main>
    </div>
    </FilterContext.Provider></Notifications>
  )
}
