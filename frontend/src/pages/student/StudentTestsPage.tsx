import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHeading } from '../../components/common/PageHeading'
import { FormField } from '../../components/forms/FormField'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { filterStudentTests, parseStudentTestList } from '../../api/studentTestContract'
import { useApiResource } from '../../api/useApiResource'

export function StudentTestsPage() {
  const [accessCode, setAccessCode] = useState('')
  const [password, setPassword] = useState('')
  const [query, setQuery] = useState('')
  const testsState = useApiResource('/tests', parseStudentTestList)
  const tests = testsState.status === 'loaded' ? filterStudentTests(testsState.data.items, query) : []

  return (
    <div className="page-stack student-tests-page">
      <PageHeading description="View tests assigned to you or available to join, subject to server authorization and availability." eyebrow="Student workspace" title="Tests" />
      <div className="student-integration-notice" role="status">Test availability and membership are server-authoritative. Only test summaries returned by the authenticated service are displayed here.</div>
      <Card className="student-test-list-card">
        <div className="problem-bank-toolbar__heading"><h2>Assigned and available tests</h2><p>Test timing, join requirements and problem access come from the server.</p></div>
        <FormField id="student-test-search" label="Search tests by title"><input id="student-test-search" onChange={(event) => setQuery(event.currentTarget.value)} placeholder="Enter a test title" type="search" value={query} /></FormField>
        {testsState.status === 'loading' ? <p aria-live="polite" className="student-integration-notice">Loading authorized test summaries…</p> : null}
        {testsState.status === 'unavailable' ? <p className="student-integration-notice" role="alert">{testsState.message}</p> : null}
        {testsState.status === 'loaded' && tests.length === 0 ? (
          <div className="problem-bank-empty" role="status">
            <span aria-hidden="true" className="problem-bank-empty__mark">CV</span>
            <h3>{query.trim() ? 'No matching tests' : 'No assigned or available tests'}</h3>
            <p>{query.trim() ? 'No returned test summaries match this title search.' : 'The server returned no assigned or available test summaries.'}</p>
          </div>
        ) : null}
        {tests.length > 0 ? (
          <ul className="student-test-list">
            {tests.map((test) => (
              <li className="student-test-row" key={test.id}>
                <div><h3><Link className="text-link" to={`/student/tests/${encodeURIComponent(test.id)}`}>{test.title}</Link></h3><p>{test.joinRequired ? 'Joining required' : 'Available to open'}{test.passwordRequired ? ' · Password required' : ''}</p></div>
                <dl><div><dt>Opens</dt><dd><time dateTime={test.opensAt}>{test.opensAt}</time></dd></div><div><dt>Closes</dt><dd><time dateTime={test.closesAt}>{test.closesAt}</time></dd></div><div><dt>Duration</dt><dd>{test.durationSeconds} seconds</dd></div></dl>
              </li>
            ))}
          </ul>
        ) : null}
      </Card>
      <Card className="student-join-card">
        <div className="problem-bank-toolbar__heading"><h2>Join with a code</h2><p>A successful code and optional password must be validated by the server.</p></div>
        <div className="student-join-fields">
          <FormField id="student-join-code" label="Access code"><input autoComplete="off" id="student-join-code" onChange={(event) => setAccessCode(event.currentTarget.value)} value={accessCode} /></FormField>
          <FormField id="student-join-password" label="Password (if required)"><input autoComplete="off" id="student-join-password" onChange={(event) => setPassword(event.currentTarget.value)} type="password" value={password} /></FormField>
        </div>
        <Button disabled type="button">Join test — backend integration pending</Button>
        <p className="form-field__message">No join request was sent. Invalid code/password responses and membership are not simulated.</p>
      </Card>
      <p className="student-subtle-link"><Link className="text-link" to="/student/submissions">View my submission history</Link></p>
    </div>
  )
}

export function StudentTestOverviewPage() {
  return (
    <StudentResourcePage
      title="Test overview"
      description="Test instructions, eligibility, timing and problem entry require server data."
      message="Test details are unavailable until the authenticated test API is connected. Starting a test requires server-validated eligibility and server time."
      fields={['Test title and schedule', 'Membership and join status', 'Server clock and deadline', 'Allowed languages and attempt limits', 'Problem list and progress']}
    />
  )
}

export function StudentSubmissionsPage() {
  return (
    <StudentResourcePage
      title="Submission history"
      description="Review your own submissions and execution states."
      message="Your submissions will appear after the authenticated, ownership-checked history source is connected. No other student’s information is shown."
      fields={['Submission ID', 'Test and problem', 'Language', 'Submitted time', 'Status and execution verdict']}
    />
  )
}

export function StudentResultsPage() {
  return (
    <StudentResourcePage
      title="Results and feedback"
      description="Released grades, teacher feedback and standings when enabled."
      message="The server controls result and standings release. Nothing is displayed until an authorized released response is available."
      fields={['Problem score and maximum', 'Released total and execution summary', 'Teacher feedback', 'AI feedback only if separately permitted', 'Standings only when enabled and released']}
    />
  )
}

function StudentResourcePage({
  title,
  description,
  message,
  fields,
}: {
  title: string
  description: string
  message: string
  fields: string[]
}) {
  return (
    <div className="page-stack student-resource-page">
      <PageHeading description={description} eyebrow="Student workspace" title={title} />
      <Card className="student-resource-card">
        <div className="student-integration-notice" role="status">{message}</div>
        <div className="student-resource-empty" role="status">
          <h2>No authorized data loaded</h2>
          <p>The page is ready to render these documented fields after backend integration:</p>
          <ul>{fields.map((field) => <li key={field}>{field}</li>)}</ul>
        </div>
      </Card>
    </div>
  )
}
