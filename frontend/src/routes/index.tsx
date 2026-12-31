import { sessionRedirect, useSession } from '../auth/session'
import type { ReactElement } from 'react'
import { Navigate, Route, Routes, type RouteObject } from 'react-router-dom'
import { AdminLayout } from '../layouts/AdminLayout'
import { AuthLayout } from '../layouts/AuthLayout'
import { StudentLayout } from '../layouts/StudentLayout'
import { TeacherLayout } from '../layouts/TeacherLayout'
import { NotFoundPage } from '../pages/errors/NotFoundPage'
import { emailAuthRoutes } from './authPaths'
import { AdminLoginPage } from '../pages/auth/AdminLoginPage'
import { EmailVerificationPage } from '../pages/auth/EmailVerificationPage'
import { ForgotPasswordPage } from '../pages/auth/ForgotPasswordPage'
import { InvitationAcceptancePage } from '../pages/auth/InvitationAcceptancePage'
import { LoginPage } from '../pages/auth/LoginPage'
import { RegistrationPage } from '../pages/auth/RegistrationPage'
import { ResetPasswordPage } from '../pages/auth/ResetPasswordPage'
import { ProblemBankPage } from '../pages/teacher/ProblemBankPage'
import { CreateProblemPage } from '../pages/teacher/CreateProblemPage'
import { TestsPage } from '../pages/teacher/TestsPage'
import { CreateTestPage } from '../pages/teacher/CreateTestPage'
import { SubmissionsPage } from '../pages/teacher/SubmissionsPage'
import { SubmissionDetailPage } from '../pages/teacher/SubmissionDetailPage'
import { DraftsPage } from '../pages/teacher/DraftsPage'
import { StudentResultsPage, StudentSubmissionDetailPage, StudentSubmissionsPage, StudentTestOverviewPage, StudentTestsPage } from '../pages/student/StudentTestsPage'
import { StudentSolvePage } from '../pages/student/StudentSolvePage'
import {
  EditProblemPage,
  ProblemCasesPage,
  ProblemReferencePage,
  TeacherAnalyticsPage,
  TeacherParticipantsPage,
  TeacherStandingsPage,
  TeacherTestOverviewPage,
} from '../pages/teacher/TeacherWorkflowPages'
import {
  AdminAuditPage,
  AdminJudgingPage,
  AdminMailPage,
  AdminOverviewPage,
  AdminProblemsPage,
  AdminSettingsPage,
  AdminStudentImportPage,
  AdminSubmissionsPage,
  AdminTestsPage,
  AdminUsersPage,
} from '../pages/admin/AdminPages'

const emailRoutes = emailAuthRoutes({
  layout: AuthLayout,
  invitation: InvitationAcceptancePage,
  verification: EmailVerificationPage,
  reset: ResetPasswordPage,
})

function renderEmailRoute(route: RouteObject, key = route.path ?? 'index'): ReactElement {
  return route.index
    ? <Route key={key} index element={route.element} />
    : <Route key={key} path={route.path} element={route.element}>{route.children?.map((child) => renderEmailRoute(child))}</Route>
}

function SessionEntry({ children }: { children: ReactElement }) {
  const { state, refresh } = useSession()
  if (state.status === 'loading') return <div className="route-session-state" role="status">Checking your session…</div>
  if (state.status === 'unavailable') return <div className="route-session-state" role="alert">{state.message} <button onClick={() => void refresh()}>Retry</button></div>
  const redirect = sessionRedirect(state)
  return redirect ? <Navigate replace to={redirect} /> : children
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<SessionEntry><Navigate replace to="/auth/login" /></SessionEntry>} />

      <Route element={<SessionEntry><AuthLayout /></SessionEntry>} path="/auth">
        <Route index element={<Navigate replace to="login" />} />
        <Route element={<LoginPage />} path="login" />
        <Route element={<AdminLoginPage />} path="admin-login" />
      </Route>
      <Route element={<AuthLayout />} path="/auth">
        <Route element={<RegistrationPage />} path="register" />
        <Route element={<ForgotPasswordPage />} path="forgot-password" />
        {emailRoutes.canonical.map((route) => renderEmailRoute(route))}
      </Route>

      {emailRoutes.aliases.map((route) => renderEmailRoute(route))}

      <Route element={<StudentLayout />} path="/student">
        <Route index element={<Navigate replace to="tests" />} />
        <Route element={<StudentTestsPage />} path="tests" />
        <Route element={<StudentTestOverviewPage />} path="tests/:testId" />
        <Route element={<StudentSolvePage />} path="tests/:testId/problems/:problemId" />
        <Route element={<StudentSubmissionsPage />} path="submissions" />
        <Route element={<StudentSubmissionDetailPage />} path="submissions/:submissionId" />
        <Route element={<StudentResultsPage />} path="results" />
      </Route>

      <Route element={<StudentLayout />} path="/tests/:testId/results">
        <Route element={<StudentResultsPage />} index />
      </Route>

      <Route element={<TeacherLayout />} path="/teacher">
        <Route index element={<Navigate replace to="problems" />} />
        <Route element={<ProblemBankPage />} path="problems" />
        <Route element={<CreateProblemPage />} path="problems/new" />
        <Route element={<EditProblemPage />} path="problems/:problemId/edit" />
        <Route element={<ProblemCasesPage />} path="problems/:problemId/cases" />
        <Route element={<ProblemReferencePage />} path="problems/:problemId/reference" />
        <Route element={<TestsPage />} path="tests" />
        <Route element={<CreateTestPage />} path="tests/new" />
        <Route element={<CreateTestPage />} path="tests/:testId/edit" />
        <Route element={<TeacherTestOverviewPage />} path="tests/:testId" />
        <Route element={<TeacherParticipantsPage />} path="tests/:testId/participants" />
        <Route element={<DraftsPage />} path="drafts" />
        <Route element={<SubmissionsPage />} path="submissions" />
        <Route element={<SubmissionDetailPage />} path="submissions/:submissionId" />
        <Route element={<TeacherStandingsPage />} path="standings" />
        <Route element={<TeacherAnalyticsPage />} path="analytics" />
      </Route>

      <Route element={<AdminLayout />} path="/admin">
        <Route index element={<Navigate replace to="overview" />} />
        <Route element={<AdminOverviewPage />} path="overview" />
        <Route element={<AdminUsersPage />} path="users" />
        <Route element={<AdminStudentImportPage />} path="students/import" />
        <Route element={<AdminSettingsPage />} path="settings" />
        <Route element={<AdminJudgingPage />} path="judging" />
        <Route element={<AdminProblemsPage />} path="problems" />
        <Route element={<AdminTestsPage />} path="tests" />
        <Route element={<AdminSubmissionsPage />} path="submissions" />
        <Route element={<AdminAuditPage />} path="audit" />
        <Route element={<AdminMailPage />} path="mail" />
      </Route>

      <Route element={<NotFoundPage />} path="*" />
    </Routes>
  )
}
