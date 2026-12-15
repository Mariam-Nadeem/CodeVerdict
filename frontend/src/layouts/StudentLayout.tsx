import { DashboardLayout } from './DashboardLayout'
import { studentNavigation } from '../routes/navigation'

export function StudentLayout() {
  return <DashboardLayout navigation={studentNavigation} role="Student" />
}
