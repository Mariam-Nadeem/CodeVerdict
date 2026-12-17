import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useRemoteLoader } from '../../api/useRemoteResource'
import { loadTeacherSubmissions } from '../../api/teacherReview'
import { PageHeading } from '../../components/common/PageHeading'
import { Card } from '../../components/ui/Card'
import { submissionVerdicts, type SubmissionVerdict } from './submissionModel'

const jobStates = ['pending', 'leased', 'retry', 'exhausted', 'succeeded'] as const
type JobState = (typeof jobStates)[number]

export function SubmissionsPage() {
  const [testId, setTestId] = useState('')
  const [cursor, setCursor] = useState('')
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<'all' | JobState>('all')
  const [verdict, setVerdict] = useState<'all' | SubmissionVerdict>('all')
  const resource = useRemoteLoader(`${testId}|${cursor}`, loadTeacherSubmissions)
  const hasRows = resource.state.status === 'loaded' && resource.state.data.kind === 'submissions' && resource.state.data.items.length > 0
  const filtered = useMemo(() => (resource.state.status === 'loaded' && resource.state.data.kind === 'submissions' ? resource.state.data.items : []).filter((item) => {
    const normalized = query.trim().toLocaleLowerCase()
    return (!normalized || item.id.toLocaleLowerCase().includes(normalized) || item.student.toLocaleLowerCase().includes(normalized) || item.problemId.toLocaleLowerCase().includes(normalized))
      && (status === 'all' || item.status === status)
      && (verdict === 'all' || item.verdict === verdict)
  }), [resource.state, query, status, verdict])

  return <div className="page-stack submissions-page">
    <PageHeading description="Review submissions returned for a staff-authorized test." eyebrow="Teacher review" title="Submissions" />
    <Card className="submissions-card">
      <div className="teacher-integration-notice" role="status">Submission lists are test-scoped. This API returns student and problem IDs, job status, verdict and grade; names and review flags are not returned.</div>
      {resource.state.status === 'loaded' && resource.state.data.kind === 'select-test' ? <label className="problem-bank-filter" htmlFor="submissions-test-select"><span>Select a test</span><select id="submissions-test-select" onChange={(event) => { setTestId(event.currentTarget.value); setCursor('') }} value=""><option value="">Choose one of your tests</option>{resource.state.data.tests.map((item) => <option key={item.id} value={item.id}>{item.title} · {item.status}</option>)}</select></label> : null}
      {resource.state.status === 'loading' ? <p aria-live="polite" className="teacher-integration-notice">Loading staff-authorized submissions…</p> : null}
      {resource.state.status === 'error' || resource.state.status === 'unavailable' ? <p className="admin-error-notice" role="alert">{resource.state.message}</p> : null}
      {resource.state.status === 'loaded' && resource.state.data.kind === 'submissions' ? <>
        <div className="submissions-filters">
          <label className="problem-bank-filter" htmlFor="submission-search"><span>Search ID</span><input id="submission-search" onChange={(event) => setQuery(event.currentTarget.value)} type="search" value={query} /></label>
          <label className="problem-bank-filter" htmlFor="submission-status-filter"><span>Execution status</span><select id="submission-status-filter" onChange={(event) => setStatus(event.currentTarget.value as typeof status)} value={status}><option value="all">All statuses</option>{jobStates.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
          <label className="problem-bank-filter" htmlFor="submission-verdict-filter"><span>Verdict</span><select id="submission-verdict-filter" onChange={(event) => setVerdict(event.currentTarget.value as typeof verdict)} value={verdict}><option value="all">All verdicts</option>{submissionVerdicts.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
        </div>
        {filtered.length ? <div aria-label="Teacher submissions" className="problem-table-scroll" role="region" tabIndex={0}><table className="problem-table submissions-table"><caption className="visually-hidden">Staff-authorized submissions for the selected test</caption><thead><tr><th scope="col">Submission</th><th scope="col">Student ID</th><th scope="col">Problem ID</th><th scope="col">Execution status</th><th scope="col">Verdict</th><th scope="col">Score</th><th scope="col">Latest grade</th><th scope="col"><span className="visually-hidden">Actions</span></th></tr></thead><tbody>{filtered.map((item) => <tr key={item.id}><th className="problem-table__title" scope="row">{item.id}</th><td>{item.student}</td><td>{item.problemId}</td><td>{item.status}</td><td>{item.verdict ?? 'Not available'}</td><td>{item.score ?? '—'}</td><td>{item.gradeScore ?? '—'}</td><td><Link className="text-link" to={`/teacher/submissions/${encodeURIComponent(item.id)}`}>Open</Link></td></tr>)}</tbody></table></div> : <div className="problem-bank-empty" role="status"><h3>{hasRows ? 'No matching submissions' : 'No submissions returned'}</h3><p>{hasRows ? 'No authorized submission rows match these filters.' : 'The backend returned no submission rows for this test. No sample records are displayed.'}</p></div>}
        {resource.state.data.nextCursor ? <button className="ui-button ui-button--secondary" onClick={() => setCursor(resource.state.status === 'loaded' && resource.state.data.kind === 'submissions' ? resource.state.data.nextCursor ?? '' : '')} type="button">Next page</button> : null}
      </> : null}
    </Card>
  </div>
}
