import { Navigate, Route, Routes } from 'react-router-dom'
import { PlaceholderPage } from '../components/common/PlaceholderPage'
import { AdminLayout } from '../layouts/AdminLayout'
import { AuthLayout } from '../layouts/AuthLayout'
import { StudentLayout } from '../layouts/StudentLayout'
import { TeacherLayout } from '../layouts/TeacherLayout'
import { NotFoundPage } from '../pages/errors/NotFoundPage'
import { AdminLoginPage } from '../pages/auth/AdminLoginPage'
import { EmailVerificationPage } from '../pages/auth/EmailVerificationPage'
import { ForgotPasswordPage } from '../pages/auth/ForgotPasswordPage'
import { InvitationAcceptancePage } from '../pages/auth/InvitationAcceptancePage'
import { LoginPage } from '../pages/auth/LoginPage'
import { RegistrationPage } from '../pages/auth/RegistrationPage'
import { ResetPasswordPage } from '../pages/auth/ResetPasswordPage'
import { ProblemBankPage } from '../pages/teacher/ProblemBankPage'

function Page({
  section,
  title,
  description,
}: {
  section: string
  title: string
  description: string
}) {
  return <PlaceholderPage section={section} title={title} description={description} />
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate replace to="/auth/login" />} />

      <Route element={<AuthLayout />} path="/auth">
        <Route index element={<Navigate replace to="login" />} />
        <Route element={<LoginPage />} path="login" />
        <Route element={<AdminLoginPage />} path="admin-login" />
        <Route element={<RegistrationPage />} path="register" />
        <Route element={<InvitationAcceptancePage />} path="accept-invitation" />
        <Route element={<EmailVerificationPage />} path="verify-email" />
        <Route element={<ForgotPasswordPage />} path="forgot-password" />
        <Route element={<ResetPasswordPage />} path="reset-password" />
      </Route>

      <Route element={<StudentLayout />} path="/student">
        <Route index element={<Navigate replace to="tests" />} />
        <Route element={<Page description="Assigned and available tests, with code-join entry where required." section="Student" title="Tests" />} path="tests" />
        <Route element={<Page description="Test details, participation state, and problem entry." section="Student" title="Test overview" />} path="tests/:testId" />
        <Route element={<Page description="Problem statement, public examples, code editor, run results, submission status, and countdown." section="Student solve view" title="Solve problem" />} path="tests/:testId/problems/:problemId" />
        <Route element={<Page description="The student's own submission history." section="Student" title="Submission history" />} path="submissions" />
        <Route element={<Page description="Results and feedback available after release, plus standings when enabled and released." section="Student" title="Results" />} path="results" />
      </Route>

      <Route element={<TeacherLayout />} path="/teacher">
        <Route index element={<Navigate replace to="problems" />} />
        <Route element={<ProblemBankPage />} path="problems" />
        <Route element={<Page description="Problem statement, formats, constraints, limits, marks, and language starters." section="Teacher authoring" title="Create problem" />} path="problems/new" />
        <Route element={<Page description="Edit a problem draft and its versioned content." section="Teacher authoring" title="Edit problem" />} path="problems/:problemId/edit" />
        <Route element={<Page description="Public and hidden cases, individual entry, and bulk import." section="Teacher authoring" title="Problem test cases" />} path="problems/:problemId/cases" />
        <Route element={<Page description="Reference solution submission, verification, and review of generated case candidates." section="Teacher authoring" title="Reference and case suggestions" />} path="problems/:problemId/reference" />
        <Route element={<Page description="Timed tests, problem selection, language and submission limits, scoring, and access settings." section="Teacher" title="Tests" />} path="tests" />
        <Route element={<Page description="Create a test and configure its schedule, problems, participation, and scoring." section="Teacher authoring" title="Create test" />} path="tests/new" />
        <Route element={<Page description="Test settings, participants, and release controls." section="Teacher" title="Test overview" />} path="tests/:testId" />
        <Route element={<Page description="Student participation and assignment status." section="Teacher" title="Participants" />} path="tests/:testId/participants" />
        <Route element={<Page description="Student drafts visible to authorized staff during and after a test." section="Teacher review" title="Student drafts" />} path="drafts" />
        <Route element={<Page description="Submissions, verdicts, scores, and review flags." section="Teacher review" title="Submissions" />} path="submissions" />
        <Route element={<Page description="Student code, case results, AI assessment, scoring breakdown, review history, and grading controls." section="Teacher review" title="Submission detail" />} path="submissions/:submissionId" />
        <Route element={<Page description="Staff standings and result release status." section="Teacher" title="Standings" />} path="standings" />
        <Route element={<Page description="Acceptance rate, average score, score distribution, and common verdicts." section="Teacher" title="Analytics" />} path="analytics" />
      </Route>

      <Route element={<AdminLayout />} path="/admin">
        <Route index element={<Navigate replace to="overview" />} />
        <Route element={<Page description="Platform operations and service health overview." section="Admin" title="Overview" />} path="overview" />
        <Route element={<Page description="Create, edit, deactivate, and delete Teacher and Student accounts." section="Admin" title="Users" />} path="users" />
        <Route element={<Page description="Bulk student account import from CSV." section="Admin" title="Student import" />} path="students/import" />
        <Route element={<Page description="Enabled languages, time and memory ceilings, AI switch, and non-secret email settings." section="Admin" title="Platform settings" />} path="settings" />
        <Route element={<Page description="Queued, running, and failed submissions, worker status, and runner health." section="Admin operations" title="Judging operations" />} path="judging" />
        <Route element={<Page description="Platform-wide problem records." section="Admin oversight" title="Problems" />} path="problems" />
        <Route element={<Page description="Platform-wide tests and participation records." section="Admin oversight" title="Tests" />} path="tests" />
        <Route element={<Page description="Platform-wide submissions and judging states." section="Admin oversight" title="Submissions" />} path="submissions" />
        <Route element={<Page description="Important account, release, override, and rejudge events." section="Admin oversight" title="Audit log" />} path="audit" />
        <Route element={<Page description="Email delivery records for sent and failed messages." section="Admin operations" title="Email delivery" />} path="mail" />
      </Route>

      <Route element={<NotFoundPage />} path="*" />
    </Routes>
  )
}
