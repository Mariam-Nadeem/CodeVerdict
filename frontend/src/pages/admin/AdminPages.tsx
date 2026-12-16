import { useState, type ReactNode } from 'react'
import { PageHeading } from '../../components/common/PageHeading'
import { FormField } from '../../components/forms/FormField'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'

const emptyStateText = 'No authorized records are loaded. Backend integration is pending; no sample records or statistics are shown.'

export function AdminOverviewPage() {
  return (
    <AdminPage title="Overview" description="Platform operations and service health." fields={['Database health', 'Queue health', 'Runner health', 'Current service status']}>
      <div className="admin-integration-notice" role="status">The health endpoint is documented, but no service response is available in this frontend checkout.</div>
    </AdminPage>
  )
}

export function AdminUsersPage() {
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('all')
  const [state, setState] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [inviteRole, setInviteRole] = useState<'Teacher' | 'Student' | ''>('')

  return (
    <div className="page-stack admin-page">
      <PageHeading description="Manage Teacher and Student accounts and invitations." eyebrow="Admin workspace" title="Users" />
      <div className="admin-integration-notice" role="status">User data and account actions require the Admin API. No account changes are sent from this page.</div>
      <Card className="admin-card">
        <div className="admin-section-heading"><h2>Accounts</h2><p>Search and filters match documented account list fields.</p></div>
        <div className="admin-filter-grid">
          <FormField id="admin-user-search" label="Search name or email"><input id="admin-user-search" onChange={(event) => setSearch(event.currentTarget.value)} value={search} /></FormField>
          <FormField id="admin-user-role-filter" label="Role"><select id="admin-user-role-filter" onChange={(event) => setRole(event.currentTarget.value)} value={role}><option value="all">All roles</option><option value="Teacher">Teacher</option><option value="Student">Student</option></select></FormField>
          <FormField id="admin-user-state-filter" label="Account state"><input id="admin-user-state-filter" onChange={(event) => setState(event.currentTarget.value)} placeholder="Filter by state" value={state} /></FormField>
        </div>
        <AdminEmptyState title={search || role !== 'all' || state ? 'No matching accounts loaded' : 'No account records loaded'} message={emptyStateText} />
        <div className="admin-disabled-actions"><Button disabled type="button" variant="secondary">Edit — unavailable</Button><Button disabled type="button" variant="secondary">Deactivate — unavailable</Button><Button disabled type="button" variant="secondary">Delete — unavailable</Button></div>
      </Card>
      <Card className="admin-card">
        <div className="admin-section-heading"><h2>Invite an account</h2><p>Admin can invite Teachers and Students. Invitation delivery is a server operation.</p></div>
        <div className="admin-filter-grid">
          <FormField id="admin-invite-name" label="Name"><input id="admin-invite-name" onChange={(event) => setName(event.currentTarget.value)} value={name} /></FormField>
          <FormField id="admin-invite-email" label="Email"><input autoComplete="off" id="admin-invite-email" onChange={(event) => setEmail(event.currentTarget.value)} type="email" value={email} /></FormField>
          <FormField id="admin-invite-role" label="Role"><select id="admin-invite-role" onChange={(event) => setInviteRole(event.currentTarget.value as typeof inviteRole)} value={inviteRole}><option value="">Choose a role</option><option value="Teacher">Teacher</option><option value="Student">Student</option></select></FormField>
        </div>
        <Button disabled type="button">Send invitation — unavailable</Button>
      </Card>
    </div>
  )
}

export function AdminStudentImportPage() {
  const [fileName, setFileName] = useState('')
  return (
    <div className="page-stack admin-page">
      <PageHeading description="Select a student CSV for server-side validation and atomic import." eyebrow="Admin workspace" title="Student import" />
      <Card className="admin-card">
        <div className="admin-integration-notice" role="status">File size, encoding and duplicate rules remain unresolved. No file is uploaded or previewed locally.</div>
        <FormField id="student-import-csv" label="Student CSV" hint="Choose a CSV file. Selection does not upload or validate it.">
          <input accept=".csv,text/csv" id="student-import-csv" onChange={(event) => setFileName(event.currentTarget.files?.[0]?.name ?? '')} type="file" />
        </FormField>
        {fileName ? <p className="form-field__message">Selected locally: {fileName}.</p> : null}
        <Button disabled type="button">Validate and import — unavailable</Button>
        <p className="form-field__message">Import results, row errors and created-account counts will only be shown from a server response.</p>
      </Card>
    </div>
  )
}

export function AdminSettingsPage() {
  return (
    <div className="page-stack admin-page">
      <PageHeading description="Review global policy controls. SMTP credentials are never displayed here." eyebrow="Admin workspace" title="Platform settings" />
      <div className="admin-integration-notice" role="status">Settings have not been loaded. Saving is disabled until the versioned settings API and current policy are available.</div>
      <Card className="admin-card">
        <div className="admin-filter-grid">
          <FormField id="admin-enabled-languages" label="Enabled languages"><select disabled id="admin-enabled-languages"><option>Unavailable</option></select></FormField>
          <FormField id="admin-max-time" label="Maximum time (ms)"><input disabled id="admin-max-time" type="number" /></FormField>
          <FormField id="admin-max-memory" label="Maximum memory (MiB)"><input disabled id="admin-max-memory" type="number" /></FormField>
          <FormField id="admin-ai-switch" label="AI features"><select disabled id="admin-ai-switch"><option>Unavailable</option></select></FormField>
        </div>
        <div className="admin-section-heading"><h2>Email policy</h2><p>Editable non-secret email options are pending a defined settings response. SMTP secrets are not requested.</p></div>
        <Button disabled type="button">Save settings — unavailable</Button>
      </Card>
    </div>
  )
}

export function AdminJudgingPage() {
  const [state, setState] = useState('all')
  return (
    <div className="page-stack admin-page">
      <PageHeading description="Monitor queued, running and failed submissions, workers and runner health." eyebrow="Admin operations" title="Judging operations" />
      <Card className="admin-card">
        <FormField id="admin-job-state" label="Job state"><select id="admin-job-state" onChange={(event) => setState(event.currentTarget.value)} value={state}><option value="all">All states</option><option value="queued">Queued</option><option value="running">Running</option><option value="failed">Failed</option></select></FormField>
        <AdminEmptyState title="No operations data loaded" message="Queue counts, worker states and runner health require the documented Admin monitoring API." />
      </Card>
    </div>
  )
}

export function AdminProblemsPage() {
  return <AdminResourcePage title="Problems" description="Platform-wide problem records." fields={['Problem ID', 'Owner', 'Title', 'Lifecycle state']} />
}

export function AdminTestsPage() {
  return <AdminResourcePage title="Tests" description="Platform-wide tests and participation records." fields={['Test ID', 'Owner', 'Title', 'Lifecycle state']} />
}

export function AdminSubmissionsPage() {
  return <AdminResourcePage title="Submissions" description="Platform-wide submission and judging records." fields={['Submission ID', 'Owner', 'Problem/test', 'Execution verdict', 'State']} />
}

export function AdminAuditPage() {
  const [event, setEvent] = useState('')
  const [date, setDate] = useState('')
  return (
    <div className="page-stack admin-page">
      <PageHeading description="Review auditable account, settings, release, override and rejudge events." eyebrow="Admin oversight" title="Audit log" />
      <Card className="admin-card">
        <div className="admin-filter-grid"><FormField id="audit-event-filter" label="Event"><input id="audit-event-filter" onChange={(e) => setEvent(e.currentTarget.value)} value={event} /></FormField><FormField id="audit-date-filter" label="Date"><input id="audit-date-filter" onChange={(e) => setDate(e.currentTarget.value)} type="date" value={date} /></FormField></div>
        <AdminEmptyState title={event || date ? 'No matching audit events loaded' : 'No audit events loaded'} message="Audit events and their allowed metadata will appear after Admin API integration. Raw audit payloads are not displayed." />
      </Card>
    </div>
  )
}

export function AdminMailPage() {
  const [status, setStatus] = useState('all')
  const [date, setDate] = useState('')
  return (
    <div className="page-stack admin-page">
      <PageHeading description="Review email delivery status and retry history without exposing credentials." eyebrow="Admin operations" title="Email delivery" />
      <Card className="admin-card">
        <div className="admin-filter-grid"><FormField id="mail-status-filter" label="Delivery status"><input id="mail-status-filter" onChange={(e) => setStatus(e.currentTarget.value)} placeholder="Filter by status" value={status === 'all' ? '' : status} /></FormField><FormField id="mail-date-filter" label="Date"><input id="mail-date-filter" onChange={(e) => setDate(e.currentTarget.value)} type="date" value={date} /></FormField></div>
        <AdminEmptyState title="No delivery records loaded" message="Sent/failed status and attempt history await the documented Admin mail API." />
      </Card>
    </div>
  )
}

function AdminResourcePage({ title, description, fields }: { title: string; description: string; fields: string[] }) {
  return (
    <div className="page-stack admin-page">
      <PageHeading description={description} eyebrow="Admin oversight" title={title} />
      <Card className="admin-card"><AdminEmptyState title={`No ${title.toLocaleLowerCase()} records loaded`} message={emptyStateText} /><ul className="admin-field-list">{fields.map((field) => <li key={field}>{field}</li>)}</ul></Card>
    </div>
  )
}

function AdminPage({ title, description, fields, children }: { title: string; description: string; fields: string[]; children?: ReactNode }) {
  return (
    <div className="page-stack admin-page">
      <PageHeading description={description} eyebrow="Admin workspace" title={title} />
      <Card className="admin-card">{children}<ul className="admin-field-list">{fields.map((field) => <li key={field}>{field}</li>)}</ul></Card>
    </div>
  )
}

function AdminEmptyState({ title, message }: { title: string; message: string }) {
  return <div className="problem-bank-empty" role="status"><h2>{title}</h2><p>{message}</p></div>
}
