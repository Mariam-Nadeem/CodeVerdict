import { DashboardLayout } from './DashboardLayout'
import { adminNavigation } from '../routes/navigation'
import { RequireRole } from './RequireRole'

export function AdminLayout() {
  return <RequireRole role="Admin"><DashboardLayout navigation={adminNavigation} role="Admin" /></RequireRole>
}
