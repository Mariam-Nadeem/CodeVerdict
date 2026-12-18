export type NavigationLink = {
  to: string
  label: string
  end?: boolean
}

export const studentNavigation: NavigationLink[] = [
  { to: '/student/tests', label: 'Tests' },
  { to: '/student/submissions', label: 'Submission history' },
  { to: '/student/results', label: 'Results' },
]

export const teacherNavigation: NavigationLink[] = [
  { to: '/teacher/problems', label: 'Problem bank' },
  { to: '/teacher/tests', label: 'Tests' },
  { to: '/teacher/submissions', label: 'Submissions' },
  { to: '/teacher/drafts', label: 'Student drafts' },
  { to: '/teacher/standings', label: 'Standings' },
  { to: '/teacher/analytics', label: 'Analytics' },
]

export const adminNavigation: NavigationLink[] = [
  { to: '/admin/overview', label: 'Overview' },
  { to: '/admin/users', label: 'Users' },
  { to: '/admin/settings', label: 'Settings' },
  { to: '/admin/judging', label: 'Judging operations' },
  { to: '/admin/problems', label: 'Problems' },
  { to: '/admin/tests', label: 'Tests' },
  { to: '/admin/submissions', label: 'Submissions' },
  { to: '/admin/audit', label: 'Audit log' },
  { to: '/admin/mail', label: 'Email delivery' },
]
