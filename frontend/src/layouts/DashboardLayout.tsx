import type { ReactNode } from 'react'
import { Link, Outlet } from 'react-router-dom'
import { NavigationItem } from '../components/common/NavigationItem'
import type { NavigationLink } from '../routes/navigation'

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
          <span className="role-badge">{role}</span>
        </div>
        <div className="dashboard-page">{children ?? <Outlet />}</div>
      </main>
    </div>
  )
}
