import { DashboardLayout } from './DashboardLayout'
import { teacherNavigation } from '../routes/navigation'

export function TeacherLayout() {
  return <DashboardLayout navigation={teacherNavigation} role="Teacher" />
}
