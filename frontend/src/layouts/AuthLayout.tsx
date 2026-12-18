import { Link, Outlet } from 'react-router-dom'

export function AuthLayout() {
  return (
    <main className="auth-shell">
      <Link className="brand brand--auth" to="/auth/login">
        <span aria-hidden="true" className="brand__mark">CV</span>
        <span className="brand__name">CodeVerdict</span>
      </Link>
      <div className="auth-content">
        <Outlet />
      </div>
    </main>
  )
}
