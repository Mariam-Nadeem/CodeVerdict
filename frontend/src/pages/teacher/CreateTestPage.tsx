import { actionError, useNotice } from '../../components/common/useNotice'
import { useMemo, useRef, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useSession } from '../../auth/session'
import { PageHeading } from '../../components/common/PageHeading'
import { FormField } from '../../components/forms/FormField'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { isValidTestWindow, testJoinModes, updateSubmissionCap } from './testPageModel'
import { getPublishedProblemHandoffStorage, parsePublishedProblemNavigationState, readPublishedProblemHandoff, writePublishedProblemHandoff } from './publishedProblemHandoff'
import { ApiError } from '../../api/client'

import { loadTeacherPublishedProblems, parseTeacherSettings, saveTeacherTestDraft } from '../../api/teacherAuthoring'
import { useRemoteLoader, useRemoteResource } from '../../api/useRemoteResource'
import { parseTeacherTestConfiguration, type TeacherTestConfiguration } from '../../api/teacherContracts'

const loadPublished = (_key: string, signal: AbortSignal) => loadTeacherPublishedProblems(signal)
const availableLanguages = ['Python', 'C++', 'JavaScript'] as const
type JoinMode = (typeof testJoinModes)[number] | ''

export function CreateTestPage() {
  const { state: sessionState } = useSession()
  const accountId = sessionState.status === 'authenticated' && sessionState.user.role === 'Teacher' ? sessionState.user.id : ''
  const { testId } = useParams<{ testId: string }>()
  return testId ? <EditTestLoader accountId={accountId} testId={testId} key={`${accountId}:${testId}`} /> : <CreateTestPageForAccount accountId={accountId} key={accountId} />
}

function EditTestLoader({ accountId, testId }: { accountId: string; testId: string }) {
  const resource = useRemoteResource(`/teacher/tests/${encodeURIComponent(testId)}`, parseTeacherTestConfiguration)
  if (resource.state.status === 'loaded') return <CreateTestPageForAccount accountId={accountId} initial={resource.state.data} key={`${accountId}:${testId}:${resource.state.data.version}`} />
  return <div className="page-stack"><PageHeading title="Edit test" description="Review the assessment settings before editing." />{resource.state.status === 'loading' ? <p role="status">Loading test…</p> : <p role="alert">{resource.state.message}</p>}<Button onClick={resource.refresh} type="button" variant="secondary">Retry</Button></div>
}

function localDate(value: string | undefined) {
  if (!value) return ''
  const date = new Date(value)
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}

function CreateTestPageForAccount({ accountId, initial }: { accountId: string; initial?: TeacherTestConfiguration }) {
  const notify = useNotice()
  const navigate = useNavigate()
  const location = useLocation()
  const storage = getPublishedProblemHandoffStorage()
  const navigationProblems = useMemo(
    () => parsePublishedProblemNavigationState(location.state, accountId),
    [location.state, accountId],
  )
  const savedHandoff = useMemo(() => readPublishedProblemHandoff(storage, accountId), [storage, accountId])
  const savedMatchesNavigation = navigationProblems !== null && savedHandoff !== null
    && JSON.stringify(savedHandoff.problems) === JSON.stringify(navigationProblems)
  const handoff = navigationProblems
    ? savedMatchesNavigation ? savedHandoff : { accountId, problems: navigationProblems, selectedIds: navigationProblems.map((problem) => problem.id) }
    : savedHandoff
  const published = useRemoteLoader(accountId, loadPublished)
  const settings = useRemoteResource('/teacher/settings', parseTeacherSettings)
  const publishedProblems = published.state.status === 'loaded' ? published.state.data.map((item) => ({ id: item.versionId, title: item.title, problemId: item.problemId })) : []
  const saveInFlight = useRef(false)
  const [title, setTitle] = useState(initial?.title ?? '')
  const [selectedProblemIds, setSelectedProblemIds] = useState<string[]>(() => initial?.problemVersionIds ?? handoff?.selectedIds ?? [])
  const [submissionCaps, setSubmissionCaps] = useState<Record<string, string>>(() => Object.fromEntries(Object.entries(initial?.submissionCaps ?? {}).map(([id, cap]) => [id, String(cap)])))
  const [opensAt, setOpensAt] = useState(localDate(initial?.opensAt))
  const [closesAt, setClosesAt] = useState(localDate(initial?.closesAt))
  const [durationSeconds, setDurationSeconds] = useState(initial ? String(initial.durationSeconds) : '')
  const [languages, setLanguages] = useState<string[]>(initial?.allowedLanguages.map((language) => language === 'cpp' ? 'C++' : language === 'python' ? 'Python' : 'JavaScript') ?? [])
  const [scoring, setScoring] = useState<'partial' | 'allOrNothing' | ''>(initial?.scoring === 'partial' || initial?.scoring === 'allOrNothing' ? initial.scoring : '')
  const [selection, setSelection] = useState<'best' | 'last' | ''>(initial?.selection === 'best' || initial?.selection === 'last' ? initial.selection : '')
  const [wrongPenalty, setWrongPenalty] = useState(initial?.wrongPenalty == null ? '' : String(initial.wrongPenalty))
  const [joinMode, setJoinMode] = useState<JoinMode>(initial?.joinMode ?? '')
  const [accessCode, setAccessCode] = useState(initial?.accessCode ?? '')
  const [joinPassword, setJoinPassword] = useState('')
  const [standingsEnabled, setStandingsEnabled] = useState<'yes' | 'no' | ''>(initial ? initial.standingsEnabled ? 'yes' : 'no' : '')
  const [allowAiFeedback, setAllowAiFeedback] = useState<'yes' | 'no' | ''>(initial ? initial.allowAiFeedback ? 'yes' : 'no' : '')
  const [assignedStudents, setAssignedStudents] = useState(initial?.assignedStudentIds.join('\n') ?? '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [persistenceWarning, setPersistenceWarning] = useState(() => {
    const state = location.state as { handoffPersistenceFailed?: unknown; originatingAccountId?: unknown } | null
    const persistenceFailed = state?.handoffPersistenceFailed === true || (navigationProblems !== null && !savedMatchesNavigation)
    return persistenceFailed && state?.originatingAccountId === accountId
      ? 'The selection could not be saved for refresh in this browser. It may still work for this visit, but may not survive a page refresh.'
      : ''
  })

  const validWindow = isValidTestWindow(opensAt, closesAt)
  const usesCodeJoin = joinMode === 'Code' || joinMode === 'Both'

  function toggleLanguage(language: string) {
    setLanguages((current) => current.includes(language)
      ? current.filter((item) => item !== language)
      : [...current, language])
  }

  async function saveDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saveInFlight.current) return
    setError('')
    if (published.state.status !== 'loaded' || settings.state.status !== 'loaded') { setError('Load published problems and Teacher settings before saving.'); return }
    if (selectedProblemIds.some((id) => !publishedProblems.some((problem) => problem.id === id))) { setError('Some selected versions are no longer eligible. Remove them and choose from the current server list.'); return }
    const enabledLanguages = settings.state.data.enabledLanguages
    if (!languages.length || languages.some((language) => !enabledLanguages.includes(language === 'C++' ? 'cpp' : language === 'Python' ? 'python' : 'javascript'))) { setError('Choose only currently enabled languages.'); return }
    const selectedBanks = publishedProblems.filter((problem) => selectedProblemIds.includes(problem.id)).map((problem) => problem.problemId)
    if (new Set(selectedBanks).size !== selectedBanks.length) { setError('Select only one published version of each problem.'); return }
    if (!validWindow || !opensAt || !closesAt || !Number.isSafeInteger(Number(durationSeconds)) || Number(durationSeconds) < 1) { setError('Enter a valid opening/closing window and a positive whole-number duration.'); return }
    const studentIds = joinMode === 'Code' ? [] : [...new Set(assignedStudents.split(/[\s,]+/).filter(Boolean))]
    if (studentIds.length > 500 || studentIds.some((id) => !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))) { setError('Enter at most 500 valid Student account UUIDs.'); return }

    const codeJoin = joinMode === 'Code' || joinMode === 'Both'

    if (!title.trim() || title.trim().length > 160 || title.includes('\0')) {
      setError('Test title is required, must be at most 160 characters, and cannot contain null characters.')
      setBusy(false)
      return
    }

    const accessCodeValid = !codeJoin || /^[a-zA-Z0-9_-]{6,64}$/.test(accessCode)
    if (!accessCodeValid) { setError('Access codes must contain 6–64 ASCII letters, numbers, underscores or hyphens.'); setBusy(false); return }
    if (codeJoin && joinPassword && (
  joinPassword.length < 15 ||
  joinPassword.length > 128 ||
  !joinPassword.trim() ||
  joinPassword.includes('\0')
)) {
  setError('An optional join password must be 15–128 characters, contain non-whitespace text, and have no null characters.')
  setBusy(false)
  return
}
    if (wrongPenalty.trim() && !/^\d{1,12}(\.\d{1,6})?$/.test(wrongPenalty)) { setError('Wrong-attempt penalty must be a nonnegative number with at most six decimal places.'); setBusy(false); return }
    if (selectedProblemIds.some((id) => !/^[1-9]\d*$/.test(submissionCaps[id] ?? ''))) { setError('Enter a positive integer submission cap for every selected problem.'); setBusy(false); return }
    saveInFlight.current = true; setBusy(true)
    try {
      const payload = {
        title: title.trim(),
        opensAt: new Date(opensAt).toISOString(),
        closesAt: new Date(closesAt).toISOString(),
        durationSeconds: Number(durationSeconds),
        allowedLanguages: languages.map((item) => item === 'C++' ? 'cpp' : item.toLowerCase()),
        problemVersionIds: selectedProblemIds,
        submissionCaps: Object.fromEntries(selectedProblemIds.map((id) => [id, Number(submissionCaps[id])])),
        scoring,
        selection,
        wrongPenalty: wrongPenalty.trim() ? Number(wrongPenalty) : null,
        joinMode: joinMode.toLowerCase(),
        accessCode: codeJoin ? accessCode : null,
        ...(codeJoin && joinPassword ? { password: joinPassword } : {}),
        assignedStudentIds: studentIds,
        standingsEnabled: standingsEnabled === 'yes',
        allowAiFeedback: allowAiFeedback === 'yes',
      }
      const created = await saveTeacherTestDraft(payload, initial)
      notify('success', 'Assessment draft saved.')
      navigate(`/teacher/tests/${encodeURIComponent(created.id)}`)
    } catch (reason) { notify('error', actionError);
      setError(reason instanceof ApiError ? reason.message : 'The test draft could not be saved. Try again.')
    } finally { saveInFlight.current = false; setBusy(false) }
  }

  return (
    <div className="page-stack create-test-page">
      <PageHeading
        actions={<Link className="ui-button ui-button--secondary" to="/teacher/tests">Back to Tests</Link>}
        description="Choose published problems, set the schedule and decide who can join."
        eyebrow="Teacher authoring"
        title={initial ? 'Edit Test' : 'Create Test'}
      />

      <div className="test-configuration-notice" role="status">
        <strong>Backend integration is active.</strong> Saving creates a draft. Publication, language coverage and membership are checked by the service. Restored browser selections are not proof of eligibility.
      </div>
      {persistenceWarning ? <p className="test-configuration-notice" role="status">{persistenceWarning}</p> : null}

      {published.state.status === 'loading' ? <p role="status">Loading published problem versions…</p> : published.state.status !== 'loaded' ? <p className="admin-error-notice" role="alert">{published.state.message} <Button onClick={published.refresh} type="button">Retry published problems</Button></p> : null}
      {published.state.status === 'loaded' && publishedProblems.length === 0 ? <div className="problem-bank-empty" role="status"><h2>No eligible published problems</h2><p>This Teacher account has no published problem versions available for a new test. Create and publish a problem in the Problem bank first.</p><Link className="text-link" to="/teacher/problems">Open Problem bank</Link></div> : null}
      {settings.state.status === 'loading' ? <p role="status">Loading Teacher settings…</p> : settings.state.status !== 'loaded' ? <p role="alert">{settings.state.message} <Button onClick={settings.refresh} type="button">Retry settings</Button></p> : null}
      {(published.state.status === 'loaded' ? selectedProblemIds : []).filter((id) => !publishedProblems.some((problem) => problem.id === id)).map((id) => <p key={id} role="status">Selected version {id} is not in the current eligible list. <Button type="button" variant="secondary" onClick={() => { const ids = selectedProblemIds.filter((value) => value !== id); setSelectedProblemIds(ids); setPersistenceWarning(writePublishedProblemHandoff(storage, accountId, publishedProblems, ids) ? '' : 'Selection changes may not survive a refresh. Browser storage is unavailable.') }}>Remove selection</Button></p>)}
      <form className="create-test-form" onSubmit={(event) => void saveDraft(event)}>
        <Card className="test-form-section">
          <div className="test-form-section__heading"><p>Section 1</p><h2>Test details</h2><span>Set a title and choose published problem versions.</span></div>
          <FormField id="test-title" label="Test title" hint="Give this test a clear title for staff and participants.">
            <input
  autoComplete="off"
  id="test-title"
  maxLength={160}
  required
  onChange={(event) => setTitle(event.currentTarget.value)}
  placeholder="Enter a test title"
  value={title}
/>
          </FormField>
          <div className="form-field">
            <label className="form-field__label" htmlFor="test-problems">Published problem versions</label>
            <select aria-describedby="test-problems-description" disabled={!publishedProblems.length} id="test-problems" multiple onChange={(event) => {
              const nextSelectedIds = Array.from(event.currentTarget.selectedOptions, (option) => option.value)
              setSelectedProblemIds(nextSelectedIds)
              const saved = writePublishedProblemHandoff(storage, accountId, publishedProblems, nextSelectedIds)
              setPersistenceWarning(saved ? '' : 'The selection could not be saved for refresh in this browser. It may still work for this visit, but may not survive a page refresh.')
            }} value={selectedProblemIds}>
              {publishedProblems.length ? publishedProblems.map((problem) => <option key={problem.id} value={problem.id}>{problem.title} · {problem.id}</option>) : <option value="">No eligible published problem versions returned</option>}
            </select>
            <p className="form-field__message" id="test-problems-description">All available pages are loaded from the Teacher published-problems endpoint. Each choice is an immutable version; choose at most one version per problem. No hidden case data is returned.</p>
          </div>
          <fieldset className="test-form-subsection">
            <legend>Per-problem submission caps</legend>
            {selectedProblemIds.length ? selectedProblemIds.map((problemId) => (
              <FormField id={`test-cap-${problemId}`} key={problemId} label={`Submission cap for ${problemId}`}>
                <input min="1" onChange={(event) => {
                  const value = event.currentTarget.value
                  setSubmissionCaps((current) => updateSubmissionCap(current, problemId, value))
                }} type="number" value={submissionCaps[problemId] ?? ''} />
              </FormField>
            )) : <p className="form-field__message">Select published problem versions to configure a cap for each one.</p>}
          </fieldset>
        </Card>

        <Card className="test-form-section">
          <div className="test-form-section__heading"><p>Section 2</p><h2>Schedule and languages</h2><span>Set the availability window, duration and supported languages.</span></div>
          <div className="test-form-grid">
            <FormField error={!validWindow ? 'Opening time must be before closing time.' : undefined} id="test-opens-at" label="Opens at" hint="Uses your browser’s local date and time.">
              <input aria-invalid={!validWindow || undefined} id="test-opens-at" onChange={(event) => setOpensAt(event.currentTarget.value)} type="datetime-local" value={opensAt} />
            </FormField>
            <FormField error={!validWindow ? 'Closing time must be after opening time.' : undefined} id="test-closes-at" label="Closes at" hint="Uses your browser’s local date and time.">
              <input aria-invalid={!validWindow || undefined} id="test-closes-at" onChange={(event) => setClosesAt(event.currentTarget.value)} type="datetime-local" value={closesAt} />
            </FormField>
          </div>
          <div className="test-form-grid">
            <FormField id="test-duration" label="Test duration (seconds)" hint="Enter a positive duration in seconds.">
              <input id="test-duration" min="1" onChange={(event) => setDurationSeconds(event.currentTarget.value)} placeholder="Duration in seconds" type="number" value={durationSeconds} />
            </FormField>
            <FormField id="test-wrong-penalty" label="Wrong-attempt penalty (optional)" hint="Optional fixed points deducted for qualifying wrong attempts; exact qualification rules remain under clarification.">
              <input id="test-wrong-penalty" min="0" onChange={(event) => setWrongPenalty(event.currentTarget.value)} placeholder="No penalty configured" step="any" type="number" value={wrongPenalty} />
            </FormField>
          </div>
          <fieldset className="test-form-subsection">
            <legend>Allowed programming languages</legend>
            <p className="form-field__message">Choose languages supported by the selected problems.</p>
            <div className="test-choice-grid">{availableLanguages.filter((language) => settings.state.status === 'loaded' && settings.state.data.enabledLanguages.includes(language === 'C++' ? 'cpp' : language === 'Python' ? 'python' : 'javascript')).map((language) => (
              <label className="test-choice" key={language}><input checked={languages.includes(language)} onChange={() => toggleLanguage(language)} type="checkbox" value={language} /><span>{language}</span></label>
            ))}</div>
          </fieldset>
        </Card>

        <Card className="test-form-section">
          <div className="test-form-section__heading"><p>Section 3</p><h2>Scoring and submission selection</h2><span>Choose how eligible submissions are scored and selected.</span></div>
          <fieldset className="test-form-subsection">
            <legend>Scoring mode</legend>
            <div className="test-choice-grid">
              <label className="test-choice"><input checked={scoring === 'partial'} name="scoring" onChange={() => setScoring('partial')} type="radio" value="partial" /><span>Partial</span></label>
              <label className="test-choice"><input checked={scoring === 'allOrNothing'} name="scoring" onChange={() => setScoring('allOrNothing')} type="radio" value="allOrNothing" /><span>All-or-Nothing</span></label>
            </div>
          </fieldset>
          <fieldset className="test-form-subsection">
            <legend>Submission selection</legend>
            <div className="test-choice-grid">
              <label className="test-choice"><input checked={selection === 'best'} name="selection" onChange={() => setSelection('best')} type="radio" value="best" /><span>Best</span></label>
              <label className="test-choice"><input checked={selection === 'last'} name="selection" onChange={() => setSelection('last')} type="radio" value="last" /><span>Last</span></label>
            </div>
          </fieldset>
        </Card>

        <Card className="test-form-section">
          <div className="test-form-section__heading"><p>Section 4</p><h2>Participation and access</h2><span>Choose how participants access the test.</span></div>
          <FormField id="test-join-mode" label="Join mode" hint="Assigned, Code or Both are the agreed participation modes.">
            <select id="test-join-mode" onChange={(event) => setJoinMode(event.currentTarget.value as JoinMode)} value={joinMode}>
              <option value="">Choose a join mode</option>
              {testJoinModes.map((mode) => <option key={mode} value={mode}>{mode}</option>)}
            </select>
          </FormField>
          {usesCodeJoin ? (
            <div className="test-form-grid">
              <FormField id="test-access-code" label="Access code" hint="Code distribution and eligibility are enforced by the server.">
                <input autoComplete="off" id="test-access-code" maxLength={64} minLength={6} onChange={(event) => setAccessCode(event.currentTarget.value)} placeholder="Enter an access code" value={accessCode} />
              </FormField>
              <FormField id="test-join-password" label="Join password (optional)" hint="Students will need this password alongside the access code.">
                <input autoComplete="new-password" id="test-join-password" onChange={(event) => setJoinPassword(event.currentTarget.value)} type="password" value={joinPassword} />
              </FormField>
            </div>
          ) : null}
          {joinMode === 'Assigned' || joinMode === 'Both' ? (
            <div className="test-assignment-empty" role="status">
              <h3>Assigned students</h3>
          <p>No Teacher student directory is available. Enter authorized Student account IDs supplied by your administrator.</p><FormField id="assigned-students" label="Assigned Student account IDs" hint="Separate UUIDs with commas, spaces or new lines."><textarea id="assigned-students" value={assignedStudents} onChange={(event) => setAssignedStudents(event.currentTarget.value)} rows={3} /></FormField>
            </div>
          ) : null}
        </Card>

        <Card className="test-form-section">
          <div className="test-form-section__heading"><p>Section 5</p><h2>Release and feedback settings</h2><span>Saving these settings does not release results.</span></div>
          <RadioChoiceGroup id="test-standings-enabled" label="Enable standings" value={standingsEnabled} onChange={setStandingsEnabled} />
          <RadioChoiceGroup id="test-ai-feedback" label="Allow AI feedback for students" value={allowAiFeedback} onChange={setAllowAiFeedback} />
        </Card>

        {error ? <p className="admin-error-notice" role="alert">{error}</p> : null}
        <div className="create-test-footer">
          <p>Saving does not publish the test. Publication is a separate server-validated action; frozen tests cannot be edited.</p>
          <Button disabled={busy || published.state.status !== 'loaded' || settings.state.status !== 'loaded' || !validWindow || !title.trim() || !opensAt || !closesAt || !durationSeconds || !languages.length || !scoring || !selection || !joinMode || !standingsEnabled || !allowAiFeedback} type="submit">{busy ? 'Saving…' : 'Save test draft'}</Button>
        </div>
      </form>
    </div>
  )
}

function RadioChoiceGroup({
  id,
  label,
  value,
  onChange,
}: {
  id: string
  label: string
  value: 'yes' | 'no' | ''
  onChange: (value: 'yes' | 'no') => void
}) {
  return (
    <fieldset className="test-form-subsection">
      <legend>{label}</legend>
      <div className="test-choice-grid">
        <label className="test-choice"><input checked={value === 'yes'} name={id} onChange={() => onChange('yes')} type="radio" value="yes" /><span>Enabled</span></label>
        <label className="test-choice"><input checked={value === 'no'} name={id} onChange={() => onChange('no')} type="radio" value="no" /><span>Disabled</span></label>
      </div>
    </fieldset>
  )
}
