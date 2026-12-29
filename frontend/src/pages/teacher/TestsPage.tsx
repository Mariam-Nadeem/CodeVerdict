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
import { useRemoteLoader } from '../../api/useRemoteResource'
import { loadTeacherTestPage } from '../../api/teacherContracts'

export function TestsPage() {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<'all' | TestLifecycleStatus>('all')
  const [joinMode, setJoinMode] = useState<'all' | TestJoinMode>('all')
  const [release, setRelease] = useState<'all' | 'none' | 'results' | 'standings' | 'both'>('all')
  const [cursor, setCursor] = useState('')
  const params = new URLSearchParams({ limit: '25' })
  if (cursor) params.set('cursor', cursor)
  const testPage = useRemoteLoader(`/teacher/tests?${params}`, loadTeacherTestPage)
  const filteredTests = useMemo(
    () => filterTeacherTests(testPage.state.status === 'loaded' ? testPage.state.data.items : [], { query, status, joinMode, release }),
    [testPage.state, query, status, joinMode, release],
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
        <div className="teacher-integration-notice" role="status">Test summaries and settings are loaded from the authenticated Teacher APIs. The current Teacher API labels all configurations as draft, including published tests; actual publication eligibility is checked by the service. Filters apply to the current page.</div>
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

        {testPage.state.status === 'loading' ? <p aria-live="polite" className="teacher-integration-notice">Loading your tests…</p> : null}
        {testPage.state.status === 'unavailable' || testPage.state.status === 'error' ? <p className="admin-error-notice" role="alert">{testPage.state.message}</p> : null}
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
        ) : testPage.state.status === 'loaded' ? (
          <div className="problem-bank-empty" role="status">
            <span aria-hidden="true" className="problem-bank-empty__mark">CV</span>
            <h3>{hasFilters ? 'No matching tests' : 'Your test list is ready'}</h3>
            <p>{hasFilters
              ? 'The backend returned no test records matching these filters.'
              : 'The backend returned no test summaries for this account. No sample tests or statistics are shown.'}</p>
            {!hasFilters ? <Link className="text-link" to="/teacher/tests/new">Configure a test</Link> : null}
          </div>
        ) : null}
        {cursor ? <button className="ui-button ui-button--secondary" onClick={() => setCursor('')} type="button">First page</button> : null}
        {testPage.state.status === 'loaded' && testPage.state.data.nextCursor ? <button className="ui-button ui-button--secondary" onClick={() => setCursor(testPage.state.status === 'loaded' ? testPage.state.data.nextCursor ?? '' : '')} type="button">Next page</button> : null}
      </Card>
    </div>
  )
}
