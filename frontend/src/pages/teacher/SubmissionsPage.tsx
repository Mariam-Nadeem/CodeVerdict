import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHeading } from '../../components/common/PageHeading'
import { Card } from '../../components/ui/Card'
import {
  filterSubmissions,
  submissionStates,
  submissionVerdicts,
  type SubmissionState,
  type SubmissionVerdict,
} from './submissionModel'

// The API contract currently defines test-scoped submissions only; do not fabricate global rows.
const submissions: import('./submissionModel').SubmissionSummary[] = []

export function SubmissionsPage() {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<'all' | SubmissionState>('all')
  const [verdict, setVerdict] = useState<'all' | SubmissionVerdict>('all')
  const [reviewFlags, setReviewFlags] = useState<'all' | 'withFlags' | 'withoutFlags'>('all')

  const filteredSubmissions = useMemo(
    () => filterSubmissions(submissions, { query, status, verdict, reviewFlags }),
    [query, status, verdict, reviewFlags],
  )
  const hasFilters = Boolean(query.trim() || status !== 'all' || verdict !== 'all' || reviewFlags !== 'all')

  return (
    <div className="page-stack submissions-page">
      <PageHeading
        description="Review submission status, execution verdicts, scores and flags."
        eyebrow="Teacher review"
        title="Submissions"
      />

      <Card className="submissions-card">
        <div className="submissions-toolbar">
          <div className="problem-bank-toolbar__heading">
            <h2>Submission list</h2>
            <p>Search by student or problem, then narrow by documented status, verdict or flags.</p>
          </div>
          <div className="submissions-filters">
            <label className="problem-bank-filter submissions-filter--search" htmlFor="submission-search">
              <span>Search student or problem</span>
              <input autoComplete="off" id="submission-search" onChange={(event) => setQuery(event.currentTarget.value)} placeholder="Enter a student or problem" type="search" value={query} />
            </label>
            <label className="problem-bank-filter" htmlFor="submission-status-filter">
              <span>Status</span>
              <select id="submission-status-filter" onChange={(event) => setStatus(event.currentTarget.value as 'all' | SubmissionState)} value={status}>
                <option value="all">All statuses</option>
                {submissionStates.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
            <label className="problem-bank-filter" htmlFor="submission-verdict-filter">
              <span>Verdict</span>
              <select id="submission-verdict-filter" onChange={(event) => setVerdict(event.currentTarget.value as 'all' | SubmissionVerdict)} value={verdict}>
                <option value="all">All verdicts</option>
                {submissionVerdicts.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
            <label className="problem-bank-filter" htmlFor="submission-review-filter">
              <span>Review flags</span>
              <select id="submission-review-filter" onChange={(event) => setReviewFlags(event.currentTarget.value as typeof reviewFlags)} value={reviewFlags}>
                <option value="all">All submissions</option>
                <option value="withFlags">With flags</option>
                <option value="withoutFlags">Without flags</option>
              </select>
            </label>
          </div>
        </div>

        {filteredSubmissions.length > 0 ? (
          <div aria-label="Teacher submissions" className="problem-table-scroll" role="region" tabIndex={0}>
            <table className="problem-table submissions-table">
              <caption className="visually-hidden">Submission IDs, students, problems, statuses, verdicts, scores and flags</caption>
              <thead><tr><th scope="col">Submission</th><th scope="col">Student</th><th scope="col">Problem</th><th scope="col">Status</th><th scope="col">Verdict</th><th scope="col">Score</th><th scope="col">Flags</th><th scope="col"><span className="visually-hidden">Actions</span></th></tr></thead>
              <tbody>{filteredSubmissions.map((submission) => (
                <tr key={submission.id}>
                  <th className="problem-table__title" scope="row">{submission.id}</th>
                  <td>{submission.student}</td>
                  <td>{submission.problem}</td>
                  <td>{submission.status}</td>
                  <td>{submission.verdict ?? 'Pending'}</td>
                  <td>{submission.score ?? '—'}</td>
                  <td>{submission.flags.length}</td>
                  <td><Link aria-label={`Open submission ${submission.id}`} className="text-link" to={`/teacher/submissions/${encodeURIComponent(submission.id)}`}>Open</Link></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        ) : (
          <div className="problem-bank-empty" role="status">
            <span aria-hidden="true" className="problem-bank-empty__mark">CV</span>
            <h3>{hasFilters ? 'No matching submissions' : 'No submissions to display'}</h3>
            <p>{hasFilters
              ? 'No loaded submission records match the current search and filters.'
              : 'Submission records are not loaded. The documented listing is test-scoped; an authorized test context and backend integration are needed before rows can appear.'}</p>
          </div>
        )}
      </Card>
    </div>
  )
}
