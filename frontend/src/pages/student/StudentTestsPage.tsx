import { AssessmentClock } from './AssessmentClock'
import { useCountdown } from './useCountdown'
import { Verdict } from './Verdict'
import { compactIdentifier, formatDate } from '../../utils/display'
import { useWorkspaceFilter } from '../../layouts/useWorkspaceFilter'
import { actionError, useNotice } from '../../components/common/useNotice'
import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { PageHeading } from '../../components/common/PageHeading'
import { FormField } from '../../components/forms/FormField'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { ApiError } from '../../api/client'
import { useRemoteLoader, useRemoteResource, type RemoteResource } from '../../api/useRemoteResource'
import { isExpiredSessionResponse } from '../../api/client'
import { useSession } from '../../auth/session'
import { canStartStudentTest, createSingleFlightLock, loadStudentResults, loadStudentSubmissionPage, loadStudentTestList, joinStudentTest, startStudentTest, studentApiErrorMessage, studentRemoteErrorMessage, validateStudentJoin } from '../../api/studentWorkspace'
import type { StudentTestList } from '../../api/studentTestContract'
import { parseStudentSubmission, parseStudentTestDetail, type StudentResults, type StudentSubmissionPage } from '../../api/studentContracts'

type HistoryView = { kind: 'choose'; tests: StudentTestList } | { kind: 'history'; data: StudentSubmissionPage }
async function loadHistory(key: string, signal: AbortSignal): Promise<HistoryView> {
  const [testId = '', cursor = ''] = key.split('|', 2)
  if (!testId) return { kind: 'choose', tests: await loadStudentTestList(cursor, signal) }
  return { kind: 'history', data: await loadStudentSubmissionPage(testId, cursor, signal) }
}
type ResultsView = { kind: 'choose'; tests: StudentTestList } | { kind: 'results'; data: StudentResults } | { kind: 'unavailable'; message: string }
async function loadResults(key: string, signal: AbortSignal): Promise<ResultsView> {
  const [testId = '', cursor = ''] = key.split('|', 2)
  if (!testId) return { kind: 'choose', tests: await loadStudentTestList(cursor, signal) }
  try { return { kind: 'results', data: await loadStudentResults(testId, signal) } }
  catch (error) { if (error instanceof ApiError && error.code === 'RESULTS_UNAVAILABLE') return { kind: 'unavailable', message: error.message }; throw error }
}

export function StudentTestsPage() {
  const notify = useNotice()
  const { refresh: refreshSession } = useSession()
  const [pageCursors, setPageCursors] = useWorkspaceFilter('pageCursors', [''])
  const cursor = pageCursors.at(-1) ?? ''
  const tests = useRemoteLoader(cursor, loadStudentTestList)
  const [accessCode, setAccessCode] = useState('')
  const [password, setPassword] = useState('')
  const [joining, setJoining] = useState(false)
  const joinLock = useRef(createSingleFlightLock())
  const [joinError, setJoinError] = useState('')
  const [joinNotice, setJoinNotice] = useState('')
  const joinValidationError = validateStudentJoin(accessCode.trim(), password)

  async function submitJoin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmedAccessCode = accessCode.trim()
    const validationError = validateStudentJoin(trimmedAccessCode, password)
    if (validationError) {
      setJoinError(validationError)
      setJoinNotice('')
      return
    }
    if (!joinLock.current.acquire()) return
    setJoining(true); setJoinError(''); setJoinNotice('')
    try {
      await joinStudentTest(trimmedAccessCode, password)
      notify('success', 'Test joined.')
      setAccessCode(''); setPassword(''); setPageCursors([''])
      setJoinNotice('You joined the test. Refreshing your list…')
      tests.refresh()
    } catch (error) { notify('error', actionError); if (isExpiredSessionResponse(error)) void refreshSession(); setJoinError(studentApiErrorMessage(error)) }
    finally { joinLock.current.release(); setJoining(false) }
  }

  return (
    <div className="page-stack student-tests-page">
      <PageHeading description="View assessments assigned to you or available to join." eyebrow="Student workspace" title="Tests" />
      <Card className="student-test-list-card">
        <div className="problem-bank-toolbar__heading"><h2>Assigned and available assessments</h2><p>Review the schedule and join requirements before you begin.</p></div>
        {tests.state.status === 'loading' ? <p className="student-integration-notice" aria-live="polite">Loading assessments…</p> : null}
        {tests.state.status === 'error' || tests.state.status === 'unavailable' ? <><p className="admin-error-notice" role="alert">{studentRemoteErrorMessage(tests.state)}</p><Button onClick={tests.refresh} type="button" variant="secondary">Retry loading tests</Button></> : null}
        {tests.state.status === 'loaded' && tests.state.data.items.length === 0 ? <div className="problem-bank-empty" role="status"><span aria-hidden="true" className="problem-bank-empty__mark">CV</span><h3>No assessments available</h3><p>Published assessments assigned to you or open for joining will appear here.</p></div> : null}
        {tests.state.status === 'loaded' && tests.state.data.items.length > 0 ? <ul className="student-test-list">{tests.state.data.items.map((test) => <li className="student-test-row" key={test.id}>
          <div><h3><Link className="text-link" to={`/student/tests/${encodeURIComponent(test.id)}`}>{test.title}</Link></h3><p>Available {formatDate(test.opensAt)} – {formatDate(test.closesAt)}</p><p>Duration: {formatStudentDuration(test.durationSeconds)}</p></div>
          <div><p>{test.joinRequired ? 'Join code required' : 'Membership confirmed'}</p><p>{test.passwordRequired ? 'Password required' : 'No password required'}</p><Link className="text-link" to={`/student/tests/${encodeURIComponent(test.id)}`}>View test</Link></div>
        </li>)}</ul> : null}
        {tests.state.status === 'loaded' && (pageCursors.length > 1 || tests.state.data.nextCursor) ? <div className="student-page-controls">{pageCursors.length > 1 ? <Button onClick={() => setPageCursors((current) => current.slice(0, -1))} type="button" variant="secondary">Previous page</Button> : null}{tests.state.data.nextCursor ? <Button onClick={() => setPageCursors((current) => [...current, tests.state.status === 'loaded' ? tests.state.data.nextCursor ?? '' : ''])} type="button" variant="secondary">Next page</Button> : null}</div> : null}
      </Card>
      <Card className="student-join-card">
        <div className="problem-bank-toolbar__heading"><h2>Join with a code</h2><p>Enter the access code and password if the assessment requires one.</p></div>
        <form className="student-join-fields" onSubmit={(event) => void submitJoin(event)}>
          <FormField id="student-join-code" label="Access code"><input autoComplete="off" id="student-join-code" maxLength={64} onChange={(event) => { setAccessCode(event.currentTarget.value); setJoinError(''); setJoinNotice('') }} required value={accessCode} /></FormField>
          <FormField id="student-join-password" label="Password (if required)"><input autoComplete="off" id="student-join-password" maxLength={128} onChange={(event) => { setPassword(event.currentTarget.value); setJoinError(''); setJoinNotice('') }} type="password" value={password} /></FormField>
          <Button disabled={joining || Boolean(joinValidationError)} type="submit">{joining ? 'Joining…' : 'Join test'}</Button>
        </form>
        {joinValidationError ? <p className="form-field__message" role="status">{joinValidationError}</p> : null}
        {joining ? <p className="student-integration-notice" role="status">Checking your access…</p> : null}
        {joinNotice ? <p className="admin-success-notice" role="status">{joinNotice}</p> : null}
        {joinError ? <p className="admin-error-notice" role="alert">{joinError}</p> : null}
      </Card>
      <p className="student-subtle-link"><Link className="text-link" to="/student/submissions">View my submission history</Link></p>
    </div>
  )
}

function formatStudentDuration(seconds: number) {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  return [hours ? `${hours} hr` : '', minutes ? `${minutes} min` : '', !hours && !minutes ? `${seconds} sec` : ''].filter(Boolean).join(' ')
}

export function StudentTestOverviewPage() {
  const notify = useNotice()
  const { refresh: refreshSession } = useSession()
  const { testId = '' } = useParams<{ testId: string }>()
  const resource = useRemoteResource(`/tests/${encodeURIComponent(testId)}`, parseStudentTestDetail)
  const [startMessage, setStartMessage] = useState('')
  const [starting, setStarting] = useState(false)
  const startLock = useRef(createSingleFlightLock())
  async function startTest() {
    if (!startLock.current.acquire()) return
    setStarting(true); setStartMessage('')
    try {
      const receipt = await startStudentTest(testId)
      notify('success', 'Assessment started or resumed.')
      resource.refresh()
      setStartMessage(`Assessment started at ${formatDate(receipt.startedAt)}. Deadline: ${formatDate(receipt.deadline)}.`)
    } catch (error) { notify('error', actionError); if (isExpiredSessionResponse(error)) void refreshSession(); setStartMessage(studentApiErrorMessage(error)) }
    finally { startLock.current.release(); setStarting(false) }
  }
  const remaining = useCountdown(resource.state.status === 'loaded' ? resource.state.data : undefined)
  const startDisabled = starting || !canStartStudentTest(resource.state.status, resource.state.status === 'error' ? resource.state.code : undefined, remaining)
  return <div className="page-stack student-resource-page"><PageHeading description="Review the schedule, rules and problems for this assessment." eyebrow="Student workspace" title={resource.state.status === 'loaded' ? resource.state.data.title : 'Assessment overview'} />
    {resource.state.status === 'loaded' && <AssessmentClock seconds={remaining} title={resource.state.data.title} />}
    <Card className="student-resource-card">{resource.state.status === 'error' && resource.state.code === 'START_REQUIRED' ? <p className="student-integration-notice" role="status">Start or resume this test to view its active details.</p> : <RemoteNotice onRetry={resource.refresh} state={resource.state} />}
      <div className="student-test-start-panel">
        <p>Your access and timing are checked when you start or resume this assessment.</p>
        <Button disabled={startDisabled} onClick={startTest} type="button">{starting ? 'Starting…' : 'Start or resume test'}</Button>
        {startMessage ? <p className={startMessage.startsWith('Assessment started') ? 'form-field__message' : 'admin-error-notice'} role={startMessage.startsWith('Assessment started') ? 'status' : 'alert'}>{startMessage}</p> : null}
      </div>
      {resource.state.status === 'loaded' ? <>
        <div className="assessment-meta">
          <span>Started {formatDate(resource.state.data.startedAt)}</span>
          <span>Due {formatDate(resource.state.data.deadline)}</span>
        </div>
        <p>{resource.state.data.aiNotice}</p><p>Allowed languages: {resource.state.data.allowedLanguages.join(', ') || 'None returned'}</p>
        <h2>Problems</h2>{resource.state.data.problems.length ? <ul className="student-test-list">{resource.state.data.problems.map((problem, index) => <li className="student-test-row" key={problem.id}><span>Problem {index + 1}</span><span>Submission cap: {problem.cap}</span><Link className="text-link" to={`/student/tests/${encodeURIComponent(testId)}/problems/${encodeURIComponent(problem.id)}`}>Open problem</Link></li>)}</ul> : <p>No problems were returned for this test.</p>}
      </> : null}
    </Card></div>
}

export function StudentSubmissionsPage() {
  const { testId = '' } = useParams<{ testId?: string }>()
  const [selectedTest, setSelectedTest] = useWorkspaceFilter('selectedTest', testId)
  const [title, setTitle] = useWorkspaceFilter('title', '')
  const [historyCursors, setHistoryCursors] = useWorkspaceFilter('historyCursors', [''])
  const [testCursors, setTestCursors] = useWorkspaceFilter('testCursors', [''])
  const historyCursor = historyCursors.at(-1) ?? ''
  const testCursor = testCursors.at(-1) ?? ''
  const resource = useRemoteLoader(`${selectedTest}|${selectedTest ? historyCursor : testCursor}`, loadHistory)
  return <div className="page-stack student-resource-page"><PageHeading description="Review your submitted work and verdicts." eyebrow="Student workspace" title="Submission history" /><Card className="student-resource-card">
    {selectedTest && <div className="assessment-meta">
      <strong>{title || 'Assessment ' + compactIdentifier(selectedTest)}</strong>
      <Button variant="secondary" type="button" onClick={() => { setSelectedTest(''); setTitle('') }}>Choose another test</Button>
    </div>}
    {resource.state.status === 'loaded' && resource.state.data.kind === 'choose' ? <><FormField id="history-test-id" label="Select a test"><select id="history-test-id" onChange={(event) => { setTitle(event.currentTarget.selectedOptions[0].text); setSelectedTest(event.currentTarget.value); setHistoryCursors(['']) }} value=""><option value="">Choose a test</option>{resource.state.data.tests.items.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}</select></FormField>{resource.state.data.tests.items.length === 0 ? <div className="student-resource-empty" role="status"><h2>No tests available for history</h2><p>Your published tests will appear here.</p></div> : null}{resource.state.data.tests.nextCursor || testCursors.length > 1 ? <div className="student-page-controls">{testCursors.length > 1 ? <Button onClick={() => setTestCursors((current) => current.slice(0, -1))} type="button" variant="secondary">Previous tests</Button> : null}{resource.state.data.tests.nextCursor ? <Button onClick={() => setTestCursors((current) => [...current, resource.state.status === 'loaded' && resource.state.data.kind === 'choose' ? resource.state.data.tests.nextCursor ?? '' : ''])} type="button" variant="secondary">More tests</Button> : null}</div> : null}</> : null}
    <RemoteNotice onRetry={resource.refresh} state={resource.state} />
    {resource.state.status === 'loaded' && resource.state.data.kind === 'history' ? resource.state.data.data.items.length ? <ul className="student-test-list">{resource.state.data.data.items.map((item) => <li className="student-test-row" key={item.id}><div><h3><Link className="text-link" to={`/student/submissions/${encodeURIComponent(item.id)}`}>View submission · {item.language}</Link></h3><p><Verdict value={item.verdict ?? item.status} /></p></div><span>Problem {compactIdentifier(item.problemId)}</span><time dateTime={item.submittedAt}>{formatDate(item.submittedAt)}</time></li>)}</ul> : <div className="problem-bank-empty" role="status"><h3>No submissions returned</h3><p>Your submissions for this assessment will appear here.</p></div> : null}
    {resource.state.status === 'loaded' && resource.state.data.kind === 'history' && (resource.state.data.data.nextCursor || historyCursors.length > 1) ? <div className="student-page-controls">{historyCursors.length > 1 ? <Button onClick={() => setHistoryCursors((current) => current.slice(0, -1))} type="button" variant="secondary">Previous page</Button> : null}{resource.state.data.data.nextCursor ? <Button onClick={() => setHistoryCursors((current) => [...current, resource.state.status === 'loaded' && resource.state.data.kind === 'history' ? resource.state.data.data.nextCursor ?? '' : ''])} type="button" variant="secondary">Next page</Button> : null}</div> : null}
  </Card></div>
}

export function StudentResultsPage() {
  const { testId = '' } = useParams<{ testId?: string }>()
  const [selectedTest, setSelectedTest] = useWorkspaceFilter('selectedTest', testId)
  const [title, setTitle] = useWorkspaceFilter('title', '')
  const [testCursors, setTestCursors] = useWorkspaceFilter('testCursors', [''])
  const testCursor = testCursors.at(-1) ?? ''
  const resource = useRemoteLoader(`${selectedTest}|${selectedTest ? '' : testCursor}`, loadResults)
  return <div className="page-stack student-resource-page"><PageHeading description="Review results and feedback released by your teacher." eyebrow="Student workspace" title="Results and feedback" /><Card className="student-resource-card">
    {selectedTest && <div className="assessment-meta">
      <strong>{title || 'Assessment ' + compactIdentifier(selectedTest)}</strong>
      <Button variant="secondary" type="button" onClick={() => { setSelectedTest(''); setTitle('') }}>Choose another test</Button>
    </div>}
    {resource.state.status === 'loaded' && resource.state.data.kind === 'choose' ? <><FormField id="results-test-id" label="Select a test"><select id="results-test-id" onChange={(event) => { setTitle(event.currentTarget.selectedOptions[0].text); setSelectedTest(event.currentTarget.value); setTestCursors(['']) }} value=""><option value="">Choose a test</option>{resource.state.data.tests.items.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}</select></FormField>{resource.state.data.tests.items.length === 0 ? <div className="student-resource-empty" role="status"><h2>No results to select</h2><p>Your published tests will appear here.</p></div> : null}{resource.state.data.tests.nextCursor || testCursors.length > 1 ? <div className="student-page-controls">{testCursors.length > 1 ? <Button onClick={() => setTestCursors((current) => current.slice(0, -1))} type="button" variant="secondary">Previous tests</Button> : null}{resource.state.data.tests.nextCursor ? <Button onClick={() => setTestCursors((current) => [...current, resource.state.status === 'loaded' && resource.state.data.kind === 'choose' ? resource.state.data.tests.nextCursor ?? '' : ''])} type="button" variant="secondary">More tests</Button> : null}</div> : null}</> : null}<RemoteNotice onRetry={resource.refresh} state={resource.state} />
    {resource.state.status === 'loaded' && resource.state.data.kind === 'results' ? <><div className="result-summary">
      <div>Released score<h2>{resource.state.data.data.total}</h2></div>
      <span>{resource.state.data.data.problems.length} problems</span>
    </div>
    <ul className="student-test-list">{resource.state.data.data.problems.map(item =>
      <li className="result-breakdown" key={item.problemId}>
        <h3>Problem {compactIdentifier(item.problemId)}</h3>
        <strong>{item.score} / {item.maximum}</strong>
        <p>{item.feedback || 'No feedback provided.'}</p>
      </li>)}</ul></> : null}
    {resource.state.status === 'loaded' && resource.state.data.kind === 'unavailable' ? <div className="problem-bank-empty" role="status"><h2>Results not available</h2><p>{resource.state.data.message}</p><Button onClick={resource.refresh} type="button" variant="secondary">Check again</Button></div> : null}
  </Card></div>
}

export function StudentSubmissionDetailPage() {
  const { submissionId = '' } = useParams<{ submissionId: string }>()
  const resource = useRemoteResource(`/submissions/${encodeURIComponent(submissionId)}`, parseStudentSubmission)
  const currentStatus = resource.state.status === 'loaded' ? resource.state.data.status : ''
  useEffect(() => {
    if (!currentStatus || currentStatus === 'finished') return
    const timer = window.setTimeout(resource.refresh, 1500)
    return () => window.clearTimeout(timer)
  }, [currentStatus, resource.refresh])
  return <div className="page-stack student-resource-page"><PageHeading description="Review the verdict and execution summary for this attempt." eyebrow="Student workspace" title="Submission detail" /><Card className="student-resource-card"><RemoteNotice onRetry={resource.refresh} state={resource.state} />{resource.state.status === 'loaded' ? <><dl className="student-submission-detail"><div><dt>Submission</dt><dd>{compactIdentifier(resource.state.data.id)}</dd></div><div><dt>Problem</dt><dd>{compactIdentifier(resource.state.data.problemId)}</dd></div><div><dt>Language</dt><dd>{resource.state.data.language}</dd></div><div><dt>Submitted</dt><dd><time dateTime={resource.state.data.submittedAt}>{formatDate(resource.state.data.submittedAt)}</time></dd></div><div><dt>Status</dt><dd>{resource.state.data.status}</dd></div><div><dt>Verdict</dt><dd><Verdict value={resource.state.data.verdict ?? resource.state.data.status} /></dd></div></dl>{resource.state.data.execution ? <section className="student-execution-result"><h2>Execution summary</h2><p>Passed: {resource.state.data.execution.passed} / {resource.state.data.execution.total} · Skipped: {resource.state.data.execution.skipped}</p>{resource.state.data.execution.hiddenFailures.map((failure, index) => <p key={`${submissionId}-hidden-${index}`}>Hidden evaluation reported a failure: {failure.verdict}</p>)}</section> : null}</> : null}</Card></div>
}

function RemoteNotice({ state, onRetry }: { state: RemoteResource<unknown>; onRetry?: () => void }) {
  if (state.status === 'loading') return <p aria-live="polite" className="student-integration-notice">Loading…</p>
  if (state.status === 'error' || state.status === 'unavailable') return <><p className="admin-error-notice" role="alert">{studentRemoteErrorMessage(state)}</p>{onRetry ? <Button onClick={onRetry} type="button" variant="secondary">Retry loading data</Button> : null}</>
  return null
}
