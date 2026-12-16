import { DashboardLayout } from './DashboardLayout'
import { teacherNavigation } from '../routes/navigation'
import { RequireRole } from './RequireRole'

export function TeacherLayout() {
  return <RequireRole role="Teacher"><DashboardLayout navigation={teacherNavigation} role="Teacher" /></RequireRole>
}
