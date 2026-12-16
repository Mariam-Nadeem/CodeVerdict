import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHeading } from '../../components/common/PageHeading'
import { Card } from '../../components/ui/Card'
import {
  filterTeacherTests,
  testJoinModes,
  testLifecycleStatuses,
  type TestJoinMode,
  type TestLifecycleStatus,
} from './testPageModel'

// Test records are intentionally absent until an authorized backend integration is available.
const tests: [] = []

export function TestsPage() {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<'all' | TestLifecycleStatus>('all')
  const [joinMode, setJoinMode] = useState<'all' | TestJoinMode>('all')
  const [release, setRelease] = useState<'all' | 'none' | 'results' | 'standings' | 'both'>('all')
  const filteredTests = useMemo(
    () => filterTeacherTests(tests, { query, status, joinMode, release }),
    [query, status, joinMode, release],
  )
  const hasFilters = Boolean(query.trim() || status !== 'all' || joinMode !== 'all' || release !== 'all')

  return (
    <div className="page-stack teacher-tests-page">
      <PageHeading
        actions={<Link className="ui-button ui-button--primary teacher-tests-create-link" to="/teacher/tests/new">Create Test</Link>}
        description="Review test schedules, participation modes, lifecycle and release state."
        eyebrow="Teacher workspace"
        title="Tests"
      />

      <Card className="teacher-tests-card">
        <div className="teacher-tests-toolbar">
          <div className="problem-bank-toolbar__heading">
            <h2>Test list</h2>
            <p>Search and narrow tests by lifecycle, join mode and released results.</p>
          </div>
          <div className="teacher-tests-filters">
            <label className="problem-bank-filter" htmlFor="teacher-tests-search">
              <span>Search tests</span>
              <input autoComplete="off" id="teacher-tests-search" onChange={(event) => setQuery(event.currentTarget.value)} placeholder="Search by test title" type="search" value={query} />
            </label>
            <label className="problem-bank-filter" htmlFor="teacher-tests-status">
              <span>Lifecycle status</span>
              <select id="teacher-tests-status" onChange={(event) => setStatus(event.currentTarget.value as 'all' | TestLifecycleStatus)} value={status}>
                <option value="all">All statuses</option>
                {testLifecycleStatuses.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
            <label className="problem-bank-filter" htmlFor="teacher-tests-join-mode">
              <span>Join mode</span>
              <select id="teacher-tests-join-mode" onChange={(event) => setJoinMode(event.currentTarget.value as 'all' | TestJoinMode)} value={joinMode}>
                <option value="all">All join modes</option>
                {testJoinModes.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
            <label className="problem-bank-filter" htmlFor="teacher-tests-release">
              <span>Results / standings release</span>
              <select id="teacher-tests-release" onChange={(event) => setRelease(event.currentTarget.value as typeof release)} value={release}>
                <option value="all">Any release state</option>
                <option value="none">Neither released</option>
                <option value="results">Results released</option>
                <option value="standings">Standings released</option>
                <option value="both">Both released</option>
              </select>
            </label>
          </div>
        </div>

        {filteredTests.length ? (
          <div aria-label="Teacher tests" className="problem-table-scroll" role="region" tabIndex={0}>
            <table className="problem-table teacher-tests-table">
              <caption className="visually-hidden">Tests, lifecycle states, join modes and release statuses</caption>
              <thead><tr><th scope="col">Test</th><th scope="col">Status</th><th scope="col">Join mode</th><th scope="col">Results</th><th scope="col">Standings</th><th scope="col"><span className="visually-hidden">Actions</span></th></tr></thead>
              <tbody>{filteredTests.map((test) => (
                <tr key={test.id}>
                  <th className="problem-table__title" scope="row">{test.title}</th>
                  <td><span className={`problem-status test-status--${test.status.toLowerCase()}`}>{test.status}</span></td>
                  <td>{test.joinMode}</td>
                  <td>{test.resultsReleased ? 'Released' : 'Not released'}</td>
                  <td>{test.standingsReleased ? 'Released' : 'Not released'}</td>
                  <td><Link className="text-link" to={`/teacher/tests/${test.id}`}>Open</Link></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        ) : (
          <div className="problem-bank-empty" role="status">
            <span aria-hidden="true" className="problem-bank-empty__mark">CV</span>
            <h3>{hasFilters ? 'No matching tests' : 'Your test list is ready'}</h3>
            <p>{hasFilters
              ? 'No loaded test records match the current search and filters.'
              : 'Test records will appear here after backend integration. No sample tests or statistics are shown.'}</p>
            {!hasFilters ? <Link className="text-link" to="/teacher/tests/new">Configure a test</Link> : null}
          </div>
        )}
      </Card>
    </div>
  )
}
