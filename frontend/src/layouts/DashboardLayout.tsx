import type { ReactNode } from 'react'
import { Link, Outlet } from 'react-router-dom'
import { NavigationItem } from '../components/common/NavigationItem'
import type { NavigationLink } from '../routes/navigation'
import { useSession } from '../auth/session'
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
  const { state } = useSession()
  const sessionEmail = state.status === 'authenticated' ? state.user.email : ''

  return (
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
          <span className="dashboard-topbar__context">Code judge platform</span>
          <div className="dashboard-topbar__account">
            {sessionEmail ? <span className="dashboard-topbar__email">{sessionEmail}</span> : null}
            <span className="role-badge">{role}</span>
            <Button disabled title="Logout requires the unresolved CSRF bootstrap contract and backend integration" type="button" variant="ghost">Sign out — unavailable</Button>
          </div>
        </div>
        <div className="dashboard-page">{children ?? <Outlet />}</div>
      </main>
    </div>
  )
}
