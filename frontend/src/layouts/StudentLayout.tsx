import { DashboardLayout } from './DashboardLayout'
import { studentNavigation } from '../routes/navigation'
import { RequireRole } from './RequireRole'

export function StudentLayout() {
  return <RequireRole role="Student"><DashboardLayout navigation={studentNavigation} role="Student" /></RequireRole>
}
