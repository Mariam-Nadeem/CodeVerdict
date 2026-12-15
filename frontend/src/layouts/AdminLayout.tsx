import { DashboardLayout } from './DashboardLayout'
import { adminNavigation } from '../routes/navigation'

export function AdminLayout() {
  return <DashboardLayout navigation={adminNavigation} role="Admin" />
}
