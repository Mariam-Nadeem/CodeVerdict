import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '../../components/ui/Card'
import { PageHeading } from '../../components/common/PageHeading'
import { useRemoteResource } from '../../api/useRemoteResource'
import { parsePage, parseTeacherProblem } from '../../api/teacherContracts'

const parseProblemPage = (value: unknown) => parsePage(value, parseTeacherProblem)

export function ProblemBankPage() {
  const [titleQuery, setTitleQuery] = useState('')
  const [difficultyQuery, setDifficultyQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'draft' | 'archived'>('all')
  const [cursor, setCursor] = useState('')
  const query = new URLSearchParams({ limit: '25' })
  if (titleQuery.trim()) query.set('search', titleQuery.trim())
  if (difficultyQuery.trim()) query.set('difficulty', difficultyQuery.trim())
  if (statusFilter !== 'all') query.set('state', statusFilter)
  if (cursor) query.set('cursor', cursor)
  const problemPage = useRemoteResource(`/problems?${query}`, parseProblemPage)
  const problems = problemPage.state.status === 'loaded' ? problemPage.state.data.items : []
  const hasFilters = Boolean(titleQuery.trim() || difficultyQuery.trim() || statusFilter !== 'all')

  return (
    <div className="page-stack problem-bank-page">
      <PageHeading
        actions={
          <Link className="ui-button ui-button--primary problem-bank-create-link" to="/teacher/problems/new">
            Create Problem
          </Link>
        }
        description="Create and manage reusable programming problems for your tests."
        eyebrow="Teacher workspace"
        title="Problem bank"
      />

      <Card className="problem-bank-card">
        <div className="teacher-integration-notice" role="status">Problem summaries are returned by your authorized backend API. Its current list response provides title, difficulty, tags, lifecycle and version; marks and case counts are not included.</div>
        <div className="problem-bank-toolbar">
          <div className="problem-bank-toolbar__heading">
            <h2>All problems</h2>
            <p>Search and filter your reusable problem bank.</p>
          </div>
          <div aria-label="Filter problems" className="problem-bank-filters" role="search">
            <label className="problem-bank-filter">
              <span>Search by title</span>
              <input
                autoComplete="off"
                onChange={(event) => { setTitleQuery(event.currentTarget.value); setCursor('') }}
                placeholder="Search problem titles"
                type="search"
                value={titleQuery}
              />
            </label>
            <label className="problem-bank-filter">
              <span>Difficulty</span>
              <input
                autoComplete="off"
                onChange={(event) => { setDifficultyQuery(event.currentTarget.value); setCursor('') }}
                placeholder="Any difficulty"
                type="search"
                value={difficultyQuery}
              />
            </label>
            <label className="problem-bank-filter">
              <span>Publication status</span>
              <select
                onChange={(event) => { setStatusFilter(event.currentTarget.value as typeof statusFilter); setCursor('') }}
                value={statusFilter}
              >
                <option value="all">All statuses</option>
                <option value="draft">Draft</option>
                <option value="archived">Archived</option>
              </select>
            </label>
          </div>
        </div>

        {problemPage.state.status === 'loading' ? <p className="teacher-integration-notice" role="status">Loading your problem summaries…</p> : null}
        {problemPage.state.status === 'unavailable' || problemPage.state.status === 'error' ? <p className="admin-error-notice" role="alert">{problemPage.state.message}</p> : null}
        {problems.length > 0 ? (
          <div className="problem-table-scroll" role="region" aria-label="Problems" tabIndex={0}>
            <table className="problem-table">
              <caption className="visually-hidden">Problem bank records and available actions</caption>
              <thead>
                <tr>
                  <th scope="col">Problem</th>
                  <th scope="col">Difficulty</th>
                  <th scope="col">Tags</th>
                  <th scope="col">Lifecycle</th>
                  <th scope="col">Version</th>
                  <th scope="col"><span className="visually-hidden">Available actions</span></th>
                </tr>
              </thead>
              <tbody>
                {problems.map((problem) => (
                  <tr key={problem.id}>
                    <th className="problem-table__title" scope="row">{problem.title}</th>
                    <td>{problem.difficulty}</td>
                    <td>{problem.tags.join(', ') || '—'}</td>
                    <td><span className={`problem-status problem-status--${problem.status}`}>{problem.status}</span></td>
                    <td>{problem.version}</td>
                    <td>
                      <div className="problem-row-actions">
                        <Link aria-label={`Edit ${problem.title}`} className="text-link" to={`/teacher/problems/${problem.id}/edit`}>Edit</Link>
                        <Link aria-label={`Manage test cases for ${problem.title}`} className="text-link" to={`/teacher/problems/${problem.id}/cases`}>Test cases</Link>
                        <Link aria-label={`Manage reference for ${problem.title}`} className="text-link" to={`/teacher/problems/${problem.id}/reference`}>Reference</Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          problemPage.state.status === 'loaded' ? <div className="problem-bank-empty" role="status">
            <span aria-hidden="true" className="problem-bank-empty__mark">CV</span>
            <h3>{hasFilters ? 'No matching problems' : 'Your problem bank is ready'}</h3>
            <p>
              {hasFilters
                ? 'The backend returned no problem records matching these filters.'
                : 'The backend returned no problem summaries for this account. No sample records are displayed.'}
            </p>
            {!hasFilters ? (
              <Link className="text-link" to="/teacher/problems/new">Start with a new problem</Link>
            ) : null}
          </div> : null
        )}
        {cursor ? <button className="ui-button ui-button--secondary" onClick={() => setCursor('')} type="button">First page</button> : null}
        {problemPage.state.status === 'loaded' && problemPage.state.data.nextCursor ? <button className="ui-button ui-button--secondary" onClick={() => setCursor(problemPage.state.status === 'loaded' ? problemPage.state.data.nextCursor ?? '' : '')} type="button">Next page</button> : null}
      </Card>
    </div>
  )
}
