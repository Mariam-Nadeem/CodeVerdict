import { useWorkspaceFilter } from '../../layouts/useWorkspaceFilter'
import { compactIdentifier, formatDate } from '../../utils/display'
import { actionError, useNotice } from '../../components/common/useNotice'
import { useRef, useState, type FormEvent } from 'react'
import { ApiError, apiDeleteWithBody, apiPatch, apiPost, apiPostForm } from '../../api/client'
import { adminInvitationFailureMessage, createAdminInvitation, validateAdminInvitation } from '../../api/adminInvitations'
import { loadServiceHealth, parseAdminOverview, parseJudgingDiagnostics, type JudgingDiagnostics, type ServiceHealthSnapshot } from '../../api/adminOverview'
import { parseAdminSubmission, parseAdminTest, parseAuditEntry, parseManagedAccount, parseManagedProblem, parseMailRecord, parsePaged, parsePlatformSettings, type ManagedAccount, type PlatformSettings } from '../../api/adminContracts'
import { useRemoteLoader, useRemoteResource, type RemoteResource } from '../../api/useRemoteResource'
import { PageHeading } from '../../components/common/PageHeading'
import { FormField } from '../../components/forms/FormField'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'

const parseAccountPage = (value: unknown) => parsePaged(value, parseManagedAccount)
const parseProblemPage = (value: unknown) => parsePaged(value, parseManagedProblem)
const parseAuditPage = (value: unknown) => parsePaged(value, parseAuditEntry)
const parseMailPage = (value: unknown) => parsePaged(value, parseMailRecord)
const parseAdminTestPage = (value: unknown) => parsePaged(value, parseAdminTest)
const parseAdminSubmissionPage = (value: unknown) => parsePaged(value, parseAdminSubmission)

export function AdminOverviewPage() {
  const { state: health } = useRemoteLoader('health', loadServiceHealth)
  const { state: summary } = useRemoteResource('/admin/dashboard', parseAdminOverview)
  const { state: judging } = useRemoteResource('/admin/judging', parseJudgingDiagnostics)
  return (
    <div className="page-stack admin-page">
      <PageHeading description="Monitor activity, service health and judging capacity." eyebrow="Admin workspace" title="Overview" />
      <div className="admin-overview-grid">
        <Card className="admin-card admin-overview-card">
          <div className="admin-section-heading"><h2>Application health</h2><p>Live availability and dependency status.</p></div>
          <AdminResourceState state={health} />
          {health.status === 'loaded' ? <AdminHealthDetails snapshot={health.data} /> : null}
        </Card>
        <Card className="admin-card admin-overview-card">
          <div className="admin-section-heading"><h2>Platform summary</h2><p>A current view of users, problems, tests and judging.</p></div>
          <AdminResourceState state={summary} />
          {summary.status === 'loaded' ? <dl className="admin-overview-metrics">
            <div><dt>Accounts</dt><dd>{summary.data.accountCount}</dd></div>
            <div><dt>Mail records</dt><dd>{summary.data.mailCount}</dd></div>
            <div><dt>Problems</dt><dd>{summary.data.problemCount}</dd></div>
            <div><dt>Judging</dt><dd>{summary.data.judgingStatus}</dd></div>
          </dl> : null}
        </Card>
        <Card className="admin-card admin-overview-card admin-overview-wide">
          <div className="admin-section-heading"><h2>Judging services</h2><p>Execution capacity and worker readiness.</p></div>
          <AdminResourceState state={judging} />
          {judging.status === 'loaded' ? <AdminJudgingDetails diagnostics={judging.data} /> : null}
        </Card>
      </div>
    </div>
  )
}

function AdminResourceState<T>({ state }: { state: RemoteResource<T> }) {
  if (state.status === 'loading') return <p className="admin-resource-state" role="status">Loading service data…</p>
  if (state.status === 'unavailable') return <p className="admin-resource-state" role="status">Service unavailable: {state.message}</p>
  if (state.status === 'error') return <p className="admin-resource-state" role="alert">Unable to load service data: {state.message}</p>
  return null
}

function AdminHealthDetails({ snapshot }: { snapshot: ServiceHealthSnapshot }) {
  const { health } = snapshot
  return <>
    <p className="admin-health-value"><span aria-hidden="true" className={`admin-health-indicator admin-health-indicator--${health.status}`} />Application status: {health.status}{snapshot.httpStatus === 503 ? ' · HTTP 503; service unavailable' : ''}</p>
    <dl className="admin-overview-services">
      <div><dt>Database</dt><dd>{health.database}</dd></div>
      <div><dt>Queue</dt><dd>{health.queue}</dd></div>
      <div><dt>Runner</dt><dd>{health.runner}</dd></div>
    </dl>
  </>
}

function AdminJudgingDetails({ diagnostics }: { diagnostics: JudgingDiagnostics }) {
  const queue = diagnostics.queue
  const submissions = queue?.submissions
  return <>
    <p className="admin-integration-notice" role="status">Judging status: {diagnostics.status}.</p>
    <dl className="admin-overview-services">
      <div><dt>Queue</dt><dd>{queue ? `${queue.status} · ${queue.queued} queued, ${queue.running} running, ${queue.failed} failed, ${queue.succeeded} succeeded` : 'Not reported'}</dd></div>
      <div><dt>Submission jobs</dt><dd>{submissions ? `${submissions.queued} queued, ${submissions.running} running, ${submissions.failed} failed, ${submissions.succeeded} succeeded` : 'Not reported'}</dd></div>
      <div><dt>Workers</dt><dd>{diagnostics.workers ? `${diagnostics.workers.ready} ready of ${diagnostics.workers.expected}` : 'Not reported'}</dd></div>
      <div><dt>Runner</dt><dd>{diagnostics.runner ? `${diagnostics.runner.status}${diagnostics.runner.checkedAt ? ` · checked ${formatDate(diagnostics.runner.checkedAt)}` : ''}` : 'Not reported'}</dd></div>
    </dl>
  </>
}

export function AdminUsersPage() {
  const notify = useNotice()
  const [search, setSearch] = useWorkspaceFilter('search', '')
  const [role, setRole] = useWorkspaceFilter('role', 'all')
  const [state, setState] = useWorkspaceFilter('state', '')
  const [cursor, setCursor] = useWorkspaceFilter('cursor', '')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [inviteRole, setInviteRole] = useState<'Teacher' | 'Student' | ''>('')
  const [editAccount, setEditAccount] = useState<ManagedAccount | null>(null)
  const [editName, setEditName] = useState('')
  const [editEmail, setEditEmail] = useState('')
  const [editRole, setEditRole] = useState<'Teacher' | 'Student'>('Student')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [inviteSubmitting, setInviteSubmitting] = useState(false)
  const inviteInFlight = useRef(false)
  const query = new URLSearchParams({ limit: '25' })
  if (search.trim()) query.set('search', search.trim())
  if (role !== 'all') query.set('role', role)
  if (state) query.set('state', state)
  if (cursor) query.set('cursor', cursor)
  const accounts = useRemoteResource(`/admin/users?${query}`, parseAccountPage)
  const inviteValidationError = validateAdminInvitation({ name, email, role: inviteRole })

  async function createAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const invalid = validateAdminInvitation({ name, email, role: inviteRole })
    if (invalid || inviteRole === '' || inviteInFlight.current) {
      if (invalid) setError(invalid)
      return
    }
    inviteInFlight.current = true
    setInviteSubmitting(true); setError(''); setNotice('')
    try {
      await createAdminInvitation({ name, email, role: inviteRole })
      notify('info', 'Account created. Invitation queued.')
      const invitedRole = inviteRole
      setName(''); setEmail(''); setInviteRole('')
      setSearch(''); setRole(invitedRole); setState('invited'); setCursor('')
      setNotice('Account created and invitation queued. Email delivery may still be pending.')
      accounts.refresh()
    } catch (reason) { notify('error', actionError); setError(adminInvitationFailureMessage(reason)) } finally { inviteInFlight.current = false; setInviteSubmitting(false) }
  }

  async function updateAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!editAccount) return
    setBusy(true); setError(''); setNotice('')
    try {
      const updated = await apiPatch<ManagedAccount>(`/admin/users/${encodeURIComponent(editAccount.id)}`, { version: editAccount.version, name: editName.trim(), email: editEmail.trim(), role: editRole })
      notify('success', 'Account updated.')
      setEditAccount(null)
      setNotice(`Updated ${updated.email}. Any existing sessions were invalidated by the service.`)
      accounts.refresh()
    } catch (reason) { notify('error', actionError); setError(apiMessage(reason)) } finally { setBusy(false) }
  }

  async function setActive(account: ManagedAccount) {
    const action = account.state === 'disabled' ? 'Reactivate this account?' : 'Deactivate this account? Existing sessions will be invalidated.'
    if (!window.confirm(action)) return
    setBusy(true); setError(''); setNotice('')
    try {
      await apiPatch(`/admin/users/${encodeURIComponent(account.id)}`, { version: account.version, active: account.state === 'disabled' })
      notify('success', 'Account access updated.')
      setNotice(account.state === 'disabled' ? 'Account reactivated.' : 'Account deactivated.')
      accounts.refresh()
    } catch (reason) { notify('error', actionError); setError(apiMessage(reason)) } finally { setBusy(false) }
  }

  async function resendInvite(account: ManagedAccount) {
    if (!window.confirm(`Request a replacement invitation for ${account.email}?`)) return
    setBusy(true); setError(''); setNotice('')
    try {
      await apiPost(`/admin/users/${encodeURIComponent(account.id)}/invitations`, {})
      notify('info', 'Invitation requested. Delivery pending.')
      setNotice('Invitation request accepted by the service. Delivery may still be pending.')
      accounts.refresh()
    } catch (reason) { notify('error', actionError); setError(apiMessage(reason)) } finally { setBusy(false) }
  }

  async function setDeletionPending(account: ManagedAccount) {
    if (!window.confirm(`Mark ${account.email} for deletion? Access will be revoked, history retained, and the account can be restored.`)) return
    setBusy(true); setError(''); setNotice('')
    try {
      await apiDeleteWithBody(`/admin/users/${encodeURIComponent(account.id)}`, { version: account.version })
      notify('success', 'Account marked for deletion.')
      setNotice('The service marked the account for deletion and revoked its access. Account history is retained.')
      accounts.refresh()
    } catch (reason) { notify('error', actionError); setError(apiMessage(reason)) } finally { setBusy(false) }
  }

  async function restoreAccount(account: ManagedAccount) {
    if (!window.confirm(`Restore ${account.email} as a disabled account?`)) return
    setBusy(true); setError(''); setNotice('')
    try {
      await apiPost(`/admin/users/${encodeURIComponent(account.id)}/restore`, { version: account.version })
      notify('success', 'Account restored in disabled state.')
      setNotice('The service restored the account in disabled state. Reactivation is a separate action.')
      accounts.refresh()
    } catch (reason) { notify('error', actionError); setError(apiMessage(reason)) } finally { setBusy(false) }
  }

  return (
    <div className="page-stack admin-page">
      <PageHeading description="Manage Teacher and Student accounts and invitations." eyebrow="Admin workspace" title="Users" />
      <div className="admin-integration-notice" role="status">Account access is enforced by the authenticated Admin service. Deletion marks an account pending, retains its history, and can be restored.</div>
      <Card className="admin-card">
        <div className="admin-section-heading"><h2>Accounts</h2><p>Search and filters are applied by the service; results are paginated.</p></div>
        <div className="admin-filter-grid">
          <FormField id="admin-user-search" label="Search name or email"><input id="admin-user-search" onChange={(event) => { setSearch(event.currentTarget.value); setCursor('') }} value={search} /></FormField>
          <FormField id="admin-user-role-filter" label="Role"><select id="admin-user-role-filter" onChange={(event) => { setRole(event.currentTarget.value); setCursor('') }} value={role}><option value="all">All roles</option><option value="Teacher">Teacher</option><option value="Student">Student</option></select></FormField>
          <FormField id="admin-user-state-filter" label="Account state"><select id="admin-user-state-filter" onChange={(event) => { setState(event.currentTarget.value); setCursor('') }} value={state}><option value="">All states</option>{['pending', 'invited', 'active', 'disabled', 'deletion_pending'].map((item) => <option key={item} value={item}>{item}</option>)}</select></FormField>
        </div>
        <AdminResourceState state={accounts.state} />
        {accounts.state.status === 'loaded' && accounts.state.data.items.length === 0 ? <AdminEmptyState title="No accounts found" message="Try a different name, role or account state." /> : null}
            {accounts.state.status === 'loaded' && accounts.state.data.items.length > 0 ? <div className="problem-table-scroll" role="region" aria-label="Managed accounts" tabIndex={0}><table className="problem-table"><thead><tr><th scope="col">Account</th><th scope="col">Role</th><th scope="col">State</th><th scope="col">Actions</th></tr></thead><tbody>{accounts.state.data.items.map((account) => <tr key={account.id}><th scope="row" className="problem-table__title">{account.name || account.email}<small>{account.email}</small></th><td>{account.role}</td><td><span className="problem-status">{account.state}</span></td><td><div className="admin-row-actions"><Button disabled={busy || account.state === 'deletion_pending'} onClick={() => { setEditAccount(account); setEditName(account.name ?? ''); setEditEmail(account.email); setEditRole(account.role) }} type="button" variant="secondary">Edit</Button>{account.state === 'invited' ? <Button disabled={busy} onClick={() => void resendInvite(account)} type="button" variant="secondary">Resend invite</Button> : null}{account.state === 'active' || account.state === 'disabled' ? <Button disabled={busy} onClick={() => void setActive(account)} type="button" variant="secondary">{account.state === 'active' ? 'Deactivate' : 'Reactivate'}</Button> : null}{account.state === 'deletion_pending' ? <Button disabled={busy} onClick={() => void restoreAccount(account)} type="button" variant="secondary">Restore</Button> : <Button disabled={busy} onClick={() => void setDeletionPending(account)} type="button" variant="secondary">Mark deletion pending</Button>}</div></td></tr>)}</tbody></table></div> : null}
        {accounts.state.status === 'loaded' && accounts.state.data.nextCursor ? <Button disabled={busy} onClick={() => setCursor(accounts.state.status === 'loaded' ? accounts.state.data.nextCursor ?? '' : '')} type="button" variant="secondary">Next page</Button> : null}
      </Card>
      {editAccount ? <Card className="admin-card"><div className="admin-section-heading"><h2>Edit account</h2><p>Changes are saved immediately by the server and may invalidate outstanding sessions or links.</p></div><form className="admin-filter-grid" onSubmit={(event) => void updateAccount(event)}><FormField id="admin-edit-name" label="Name"><input id="admin-edit-name" onChange={(event) => setEditName(event.currentTarget.value)} required value={editName} /></FormField><FormField id="admin-edit-email" label="Email"><input autoComplete="off" id="admin-edit-email" onChange={(event) => setEditEmail(event.currentTarget.value)} required type="email" value={editEmail} /></FormField><FormField id="admin-edit-role" label="Role"><select id="admin-edit-role" onChange={(event) => setEditRole(event.currentTarget.value as typeof editRole)} value={editRole}><option value="Teacher">Teacher</option><option value="Student">Student</option></select></FormField><div className="admin-row-actions"><Button disabled={busy} type="submit">Save account</Button><Button disabled={busy} onClick={() => setEditAccount(null)} type="button" variant="secondary">Cancel</Button></div></form></Card> : null}
      <Card className="admin-card">
        <div className="admin-section-heading"><h2>Invite an account</h2><p>Send a single-use activation invitation to a Teacher or Student. The account and email job are created by the authenticated Admin service.</p></div>
        <form className="admin-filter-grid" onSubmit={(event) => void createAccount(event)}>
          <FormField id="admin-invite-name" label="Name"><input autoComplete="name" id="admin-invite-name" maxLength={160} onChange={(event) => { setName(event.currentTarget.value); setError(''); setNotice('') }} required value={name} /></FormField>
          <FormField id="admin-invite-email" label="Email"><input autoComplete="off" id="admin-invite-email" maxLength={254} onChange={(event) => { setEmail(event.currentTarget.value.trim()); setError(''); setNotice('') }} required type="email" value={email} /></FormField>
          <FormField id="admin-invite-role" label="Role"><select id="admin-invite-role" onChange={(event) => { setInviteRole(event.currentTarget.value as typeof inviteRole); setError(''); setNotice('') }} required value={inviteRole}><option value="">Choose a role</option><option value="Teacher">Teacher</option><option value="Student">Student</option></select></FormField>
          <Button aria-describedby="admin-invite-hint" disabled={inviteSubmitting || Boolean(inviteValidationError)} type="submit">{inviteSubmitting ? 'Sending invitation…' : 'Send invitation'}</Button>
        </form>
        {inviteValidationError ? <p className="form-field__message" id="admin-invite-hint" role="status">{inviteValidationError}</p> : <p className="form-field__message" id="admin-invite-hint">Submitting creates the invited account and queues the activation email.</p>}
        {inviteSubmitting ? <p className="admin-resource-state" role="status">Creating the account and queuing its invitation…</p> : null}
      </Card>
      {notice ? <p className="admin-success-notice" role="status">{notice}</p> : null}{error ? <p className="admin-error-notice" role="alert">{error}</p> : null}
    </div>
  )
}

export function AdminStudentImportPage() {
  const notify = useNotice()
  const [file, setFile] = useState<File | null>(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [errorRows, setErrorRows] = useState<number[]>([])
  async function uploadStudents(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formElement = event.currentTarget
    if (!file) return
    setBusy(true); setMessage(''); setError(''); setErrorRows([])
    if (file.size > 131072) { setError('The selected CSV exceeds the server limit of 128 KiB.'); setBusy(false); return }
    try {
      const form = new FormData()
      form.append('file', file)
      const result = await apiPostForm<{ created: number }>('/admin/students/import', form)
      setMessage(`The service created ${result.created} student accounts. Invitation messages may still be pending.`)
      notify('info', 'Import processed. Check the account count below.')
      setFile(null)
      formElement.reset()
    } catch (reason) { notify('error', actionError);
      setError(apiMessage(reason))
      if (reason instanceof ApiError) setErrorRows(reason.rows ?? [])
    } finally { setBusy(false) }
  }
  return (
    <div className="page-stack admin-page">
      <PageHeading description="Upload a CSV to create student accounts together." eyebrow="Admin workspace" title="Student import" />
      <Card className="admin-card">
        <div className="admin-integration-notice" role="status">The service accepts UTF-8 CSV with the exact header name,email, up to 100 students and 128 KiB. Import is atomic. The selected file is sent only after submission.</div>
        <form onSubmit={(event) => void uploadStudents(event)}>
          <FormField id="student-import-csv" label="Student CSV" hint="Choose a CSV file. Selection does not upload it until you submit.">
            <input accept=".csv,text/csv" id="student-import-csv" onChange={(event) => setFile(event.currentTarget.files?.[0] ?? null)} type="file" />
          </FormField>
          {file ? <p className="form-field__message">Selected locally: {file.name} ({file.size} bytes).</p> : null}
          <Button disabled={busy || !file} type="submit">{busy ? 'Importing…' : 'Validate and import students'}</Button>
        </form>
        {message ? <p className="admin-success-notice" role="status">{message}</p> : null}
        {error ? <p className="admin-error-notice" role="alert">{error}{errorRows.length ? ` Affected CSV rows: ${errorRows.join(', ')}.` : ''}</p> : null}
      </Card>
    </div>
  )
}

export function AdminSettingsPage() {
  const settings = useRemoteResource('/admin/settings', parsePlatformSettings)
  const [savedSettings, setSavedSettings] = useState<PlatformSettings | null>(null)
  const [notice, setNotice] = useState('')
  const current = savedSettings ?? (settings.state.status === 'loaded' ? settings.state.data : null)
  return (
    <div className="page-stack admin-page">
      <PageHeading description="Review global policy controls. SMTP credentials are never displayed here." eyebrow="Admin workspace" title="Platform settings" />
      <AdminResourceState state={settings.state} />
      <Card className="admin-card">
        {current ? <AdminSettingsEditor key={current.version} current={current} onSaved={(next) => { setSavedSettings(next); setNotice('Settings updated by the service.') }} /> : null}
        {notice ? <p className="admin-success-notice" role="status">{notice}</p> : null}
      </Card>
    </div>
  )
}

function AdminSettingsEditor({ current, onSaved }: { current: PlatformSettings; onSaved: (next: PlatformSettings) => void }) {
  const notify = useNotice()
  const [languages, setLanguages] = useState(current.enabledLanguages)
  const [maxTimeMs, setMaxTimeMs] = useState(String(current.maxTimeMs))
  const [maxMemoryMiB, setMaxMemoryMiB] = useState(String(current.maxMemoryMiB))
  const [aiEnabled, setAiEnabled] = useState(current.aiEnabled)
  const [welcome, setWelcome] = useState(current.emailOptions.welcome ?? true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  function toggleLanguage(language: string) { setLanguages((old) => old.includes(language) ? old.filter((item) => item !== language) : [...old, language]) }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError('')
    try {
      const updated = await apiPatch<unknown>('/admin/settings', { version: current.version, enabledLanguages: languages, maxTimeMs: Number(maxTimeMs), maxMemoryMiB: Number(maxMemoryMiB), aiEnabled, emailOptions: { welcome } })
      onSaved(parsePlatformSettings(updated))
      notify('success', 'Settings saved.')
    } catch (reason) { notify('error', actionError); setError(apiMessage(reason)) } finally { setBusy(false) }
  }
  return <form className="admin-card" onSubmit={(event) => void save(event)}>
    <div className="admin-integration-notice" role="status">Editing policy version {current.version}. The service rejects stale updates. SMTP credentials are never requested. AI scoring follows the policy above; this demonstration uses deterministic mock AI where configured. Live provider availability is not implied.</div>
    <fieldset className="test-form-subsection"><legend>Enabled languages</legend><div className="test-choice-grid">{['python', 'cpp', 'javascript'].map((language) => <label className="test-choice" key={language}><input checked={languages.includes(language)} onChange={() => toggleLanguage(language)} type="checkbox" value={language} /><span>{language}</span></label>)}</div></fieldset>
    <div className="admin-filter-grid"><FormField id="admin-max-time" label="Maximum time (ms)"><input id="admin-max-time" max="60000" min="1" onChange={(event) => setMaxTimeMs(event.currentTarget.value)} required type="number" value={maxTimeMs} /></FormField><FormField id="admin-max-memory" label="Maximum memory (MiB)"><input id="admin-max-memory" max="4096" min="1" onChange={(event) => setMaxMemoryMiB(event.currentTarget.value)} required type="number" value={maxMemoryMiB} /></FormField></div>
    <div className="admin-filter-grid"><FormField id="admin-ai-switch" label="AI features"><select id="admin-ai-switch" onChange={(event) => setAiEnabled(event.currentTarget.value === 'enabled')} value={aiEnabled ? 'enabled' : 'disabled'}><option value="disabled">Disabled</option><option value="enabled">Enabled</option></select></FormField><FormField id="admin-welcome-mail" label="Welcome emails"><select id="admin-welcome-mail" onChange={(event) => setWelcome(event.currentTarget.value === 'enabled')} value={welcome ? 'enabled' : 'disabled'}><option value="enabled">Enabled</option><option value="disabled">Disabled</option></select></FormField></div>
    {error ? <p className="admin-error-notice" role="alert">{error}</p> : null}<Button disabled={busy || languages.length === 0} type="submit">{busy ? 'Saving…' : 'Save settings'}</Button>
  </form>
}

export function AdminJudgingPage() {
  const judging = useRemoteResource('/admin/judging', parseJudgingDiagnostics)
  return (
    <div className="page-stack admin-page">
      <PageHeading description="Check runner availability and judging capacity." eyebrow="Admin operations" title="Judging operations" />
      <Card className="admin-card">
        <AdminResourceState state={judging.state} />
        {judging.state.status === 'loaded' ? <AdminJudgingDetails diagnostics={judging.state.data} /> : null}
      </Card>
    </div>
  )
}

export function AdminProblemsPage() {
  const [search, setSearch] = useState('')
  const [state, setState] = useState('')
  const [owner, setOwner] = useState('')
  const [cursor, setCursor] = useState('')
  const query = new URLSearchParams({ limit: '25' })
  if (search.trim()) query.set('search', search.trim())
  if (state) query.set('state', state)
  if (owner.trim()) query.set('owner', owner.trim())
  if (cursor) query.set('cursor', cursor)
  const problems = useRemoteResource(`/admin/problems?${query}`, parseProblemPage)
  return <div className="page-stack admin-page"><PageHeading title="Problems" eyebrow="Admin oversight" description="Browse problem owners, versions and publication status." /><Card className="admin-card"><div className="admin-filter-grid"><FormField id="admin-problem-search" label="Search title"><input id="admin-problem-search" onChange={(event) => { setSearch(event.currentTarget.value); setCursor('') }} type="search" value={search} /></FormField><FormField id="admin-problem-state" label="State"><select id="admin-problem-state" onChange={(event) => { setState(event.currentTarget.value); setCursor('') }} value={state}><option value="">All</option><option value="draft">Draft</option><option value="archived">Archived</option></select></FormField><FormField id="admin-problem-owner" label="Owner account ID"><input id="admin-problem-owner" onChange={(event) => { setOwner(event.currentTarget.value); setCursor('') }} value={owner} /></FormField></div><AdminResourceState state={problems.state} />{problems.state.status === 'loaded' && !problems.state.data.items.length ? <AdminEmptyState title="No problems found" message="The service returned no problem summaries for these filters." /> : null}{problems.state.status === 'loaded' && problems.state.data.items.length ? <div className="problem-table-scroll" role="region" aria-label="Platform problems" tabIndex={0}><table className="problem-table"><thead><tr><th scope="col">Title</th><th scope="col">Owner</th><th scope="col">Difficulty</th><th scope="col">State</th><th scope="col">Version</th></tr></thead><tbody>{problems.state.data.items.map((problem) => <tr key={problem.id}><th scope="row" className="problem-table__title">{problem.title}<small>{problem.tags.join(', ') || 'No tags'}</small></th><td><span title={problem.owner}>{compactIdentifier(problem.owner)}</span></td><td>{problem.difficulty}</td><td><span className="problem-status">{problem.status}</span></td><td>{problem.version}</td></tr>)}</tbody></table></div> : null}{problems.state.status === 'loaded' && problems.state.data.nextCursor ? <Button onClick={() => setCursor(problems.state.status === 'loaded' ? problems.state.data.nextCursor ?? '' : '')} type="button" variant="secondary">Next page</Button> : null}</Card></div>
}

export function AdminTestsPage() {
  const [owner, setOwner] = useState(''); const [state, setState] = useState(''); const [cursor, setCursor] = useState('')
  const query = new URLSearchParams({ limit: '25' }); if (owner.trim()) query.set('owner', owner.trim()); if (state) query.set('state', state); if (cursor) query.set('cursor', cursor)
  const records = useRemoteResource(`/admin/tests?${query}`, parseAdminTestPage)
  return <div className="page-stack admin-page"><PageHeading title="Tests" eyebrow="Admin oversight" description="Review schedules and publication status across assessments." /><Card className="admin-card"><div className="admin-filter-grid"><FormField id="admin-test-owner" label="Owner account ID"><input id="admin-test-owner" onChange={(event) => { setOwner(event.currentTarget.value); setCursor('') }} value={owner} /></FormField><FormField id="admin-test-state" label="Lifecycle state"><select id="admin-test-state" onChange={(event) => { setState(event.currentTarget.value); setCursor('') }} value={state}><option value="">All states</option><option value="draft">Draft</option><option value="published">Published</option><option value="resultsReleased">Results released</option></select></FormField></div><AdminResourceState state={records.state} />{records.state.status === 'loaded' && !records.state.data.items.length ? <AdminEmptyState title="No tests found" message="The service returned no test records for these filters." /> : null}{records.state.status === 'loaded' && records.state.data.items.length ? <div className="problem-table-scroll" role="region" aria-label="Admin tests" tabIndex={0}><table className="problem-table"><thead><tr><th>Test</th><th>Owner</th><th>Window</th><th>State</th></tr></thead><tbody>{records.state.data.items.map((test) => <tr key={test.id}><th className="problem-table__title" scope="row">{test.title}</th><td><span title={test.owner}>{compactIdentifier(test.owner)}</span></td><td><time dateTime={test.opensAt}>{formatDate(test.opensAt)}</time> — <time dateTime={test.closesAt}>{formatDate(test.closesAt)}</time></td><td><span className="problem-status">{test.status}</span></td></tr>)}</tbody></table></div> : null}{records.state.status === 'loaded' && records.state.data.nextCursor ? <Button onClick={() => setCursor(records.state.status === 'loaded' ? records.state.data.nextCursor ?? '' : '')} type="button" variant="secondary">Next page</Button> : null}</Card></div>
}

export function AdminSubmissionsPage() {
  const [owner, setOwner] = useState(''); const [state, setState] = useState(''); const [verdict, setVerdict] = useState(''); const [cursor, setCursor] = useState('')
  const query = new URLSearchParams({ limit: '25' }); if (owner.trim()) query.set('owner', owner.trim()); if (state) query.set('state', state); if (verdict) query.set('verdict', verdict); if (cursor) query.set('cursor', cursor)
  const records = useRemoteResource(`/admin/submissions?${query}`, parseAdminSubmissionPage)
  return <div className="page-stack admin-page"><PageHeading title="Submissions" eyebrow="Admin oversight" description="Track submission times, verdicts and scores." /><Card className="admin-card"><div className="admin-filter-grid"><FormField id="admin-submission-owner" label="Owner account ID"><input id="admin-submission-owner" onChange={(event) => { setOwner(event.currentTarget.value); setCursor('') }} value={owner} /></FormField><FormField id="admin-submission-state" label="State"><input id="admin-submission-state" onChange={(event) => { setState(event.currentTarget.value); setCursor('') }} value={state} /></FormField><FormField id="admin-submission-verdict" label="Verdict"><input id="admin-submission-verdict" onChange={(event) => { setVerdict(event.currentTarget.value); setCursor('') }} value={verdict} /></FormField></div><AdminResourceState state={records.state} />{records.state.status === 'loaded' && !records.state.data.items.length ? <AdminEmptyState title="No submissions found" message="The service returned no submission records for these filters." /> : null}{records.state.status === 'loaded' && records.state.data.items.length ? <div className="problem-table-scroll" role="region" aria-label="Admin submissions" tabIndex={0}><table className="problem-table"><thead><tr><th>Submission</th><th>Owner / Student</th><th>Test / Problem</th><th>Submitted</th><th>Score</th><th>Verdict</th><th>State</th></tr></thead><tbody>{records.state.data.items.map((row) => <tr key={row.id}><th className="problem-table__title" scope="row"><span title={row.id}>{compactIdentifier(row.id)}</span></th><td><span title={row.owner}>{compactIdentifier(row.owner)}</span><small><span title={row.studentId}>{compactIdentifier(row.studentId)}</span></small></td><td><span title={row.testId}>{compactIdentifier(row.testId)}</span><small><span title={row.problemId}>{compactIdentifier(row.problemId)}</span></small></td><td><time dateTime={row.submittedAt}>{formatDate(row.submittedAt)}</time></td><td>{row.score ?? '—'}</td><td>{row.verdict ?? 'Pending'}</td><td><span className="problem-status">{row.state}</span></td></tr>)}</tbody></table></div> : null}{records.state.status === 'loaded' && records.state.data.nextCursor ? <Button onClick={() => setCursor(records.state.status === 'loaded' ? records.state.data.nextCursor ?? '' : '')} type="button" variant="secondary">Next page</Button> : null}</Card></div>
}

export function AdminAuditPage() {
  const [event, setEvent] = useState('')
  const [date, setDate] = useState('')
  const [cursor, setCursor] = useState('')
  const query = new URLSearchParams({ limit: '25' })
  if (event.trim()) query.set('event', event.trim())
  addDateRange(query, date)
  if (cursor) query.set('cursor', cursor)
  const records = useRemoteResource(`/admin/audit?${query}`, parseAuditPage)
  return (
    <div className="page-stack admin-page">
      <PageHeading description="Review auditable account, settings, release, override and rejudge events." eyebrow="Admin oversight" title="Audit log" />
      <Card className="admin-card">
        <div className="admin-filter-grid"><FormField id="audit-event-filter" label="Event"><input id="audit-event-filter" onChange={(e) => { setEvent(e.currentTarget.value); setCursor('') }} value={event} /></FormField><FormField id="audit-date-filter" label="Date (UTC)"><input id="audit-date-filter" onChange={(e) => { setDate(e.currentTarget.value); setCursor('') }} type="date" value={date} /></FormField></div>
        <AdminResourceState state={records.state} />
        {records.state.status === 'loaded' && !records.state.data.items.length ? <AdminEmptyState title="No audit events found" message="The service returned no events for these filters." /> : null}
        {records.state.status === 'loaded' && records.state.data.items.length ? <div className="problem-table-scroll" role="region" aria-label="Audit events" tabIndex={0}><table className="problem-table"><thead><tr><th scope="col">Time</th><th scope="col">Event</th><th scope="col">Actor</th><th scope="col">Target</th><th scope="col">Outcome</th></tr></thead><tbody>{records.state.data.items.map((row) => <tr key={row.id}><td><time dateTime={row.createdAt}>{formatDate(row.createdAt)}</time></td><td>{row.action}</td><td><span title={row.actor}>{compactIdentifier(row.actor)}</span></td><td>{row.targetKind}: {row.targetId}</td><td>{row.outcome}</td></tr>)}</tbody></table></div> : null}
        {records.state.status === 'loaded' && records.state.data.nextCursor ? <Button onClick={() => setCursor(records.state.status === 'loaded' ? records.state.data.nextCursor ?? '' : '')} type="button" variant="secondary">Next page</Button> : null}
      </Card>
    </div>
  )
}

export function AdminMailPage() {
  const [status, setStatus] = useState('all')
  const [date, setDate] = useState('')
  const [cursor, setCursor] = useState('')
  const query = new URLSearchParams({ limit: '25' })
  if (status !== 'all') query.set('status', status)
  addDateRange(query, date)
  if (cursor) query.set('cursor', cursor)
  const records = useRemoteResource(`/admin/mail?${query}`, parseMailPage)
  return (
    <div className="page-stack admin-page">
      <PageHeading description="Review email delivery status and retry history without exposing credentials." eyebrow="Admin operations" title="Email delivery" />
      <Card className="admin-card">
        <div className="admin-filter-grid"><FormField id="mail-status-filter" label="Delivery status"><input id="mail-status-filter" onChange={(e) => { setStatus(e.currentTarget.value || 'all'); setCursor('') }} placeholder="Filter by status" value={status === 'all' ? '' : status} /></FormField><FormField id="mail-date-filter" label="Date (UTC)"><input id="mail-date-filter" onChange={(e) => { setDate(e.currentTarget.value); setCursor('') }} type="date" value={date} /></FormField></div>
        <AdminResourceState state={records.state} />
        {records.state.status === 'loaded' && !records.state.data.items.length ? <AdminEmptyState title="No delivery records found" message="The service returned no mail records for these filters." /> : null}
        {records.state.status === 'loaded' && records.state.data.items.length ? <div className="problem-table-scroll" role="region" aria-label="Mail records" tabIndex={0}><table className="problem-table"><thead><tr><th scope="col">Created</th><th scope="col">Type</th><th scope="col">Status</th><th scope="col">Attempts</th></tr></thead><tbody>{records.state.data.items.map((row) => <tr key={row.id}><td><time dateTime={row.createdAt}>{formatDate(row.createdAt)}</time></td><td>{row.type}</td><td><span className="problem-status">{row.status}</span></td><td>{row.attempts}</td></tr>)}</tbody></table></div> : null}
        {records.state.status === 'loaded' && records.state.data.nextCursor ? <Button onClick={() => setCursor(records.state.status === 'loaded' ? records.state.data.nextCursor ?? '' : '')} type="button" variant="secondary">Next page</Button> : null}
      </Card>
    </div>
  )
}

function AdminEmptyState({ title, message }: { title: string; message: string }) {
  return <div className="problem-bank-empty" role="status"><h2>{title}</h2><p>{message}</p></div>
}

function addDateRange(query: URLSearchParams, date: string) {
  if (!date) return
  query.set('from', new Date(`${date}T00:00:00.000Z`).toISOString())
  query.set('to', new Date(`${date}T23:59:59.999Z`).toISOString())
}

function apiMessage(error: unknown) {
  if (error instanceof ApiError) return error.message
  return 'The service request could not be completed. Try again.'
}
