import { useCallback, useMemo, useState } from 'react'
import { PageHeading } from '../../components/common/PageHeading'
import { Card } from '../../components/ui/Card'
import { filterTeacherDrafts, type TeacherDraftSummary } from './draftsModel'
import { loadTeacherDrafts } from '../../api/teacherReview'
import { loadTeacherTestPage } from '../../api/teacherContracts'
import { useRemoteLoader } from '../../api/useRemoteResource'

export function DraftsPage() {
  const [query, setQuery] = useState('')
  const [testId, setTestId] = useState('')
  const [cursor, setCursor] = useState('')
  const [studentId, setStudentId] = useState('')
  const [problemId, setProblemId] = useState('')
  const tests = useRemoteLoader('teacher-draft-tests', loadTeacherTestPage)
  const loadDrafts = useCallback(async (_key: string, signal: AbortSignal) => testId ? loadTeacherDrafts(testId, { cursor, studentId, problemId }, signal) : ({ items: [], nextCursor: null }), [testId, cursor, studentId, problemId])
  const drafts = useRemoteLoader(`${testId}|${cursor}|${studentId}|${problemId}`, loadDrafts)
  const filteredDrafts = useMemo(() => filterTeacherDrafts(drafts.state.status === 'loaded' ? drafts.state.data.items : [] as TeacherDraftSummary[], query), [drafts.state, query])
  const hasSearch = Boolean(query.trim())

  return (
    <div className="page-stack teacher-drafts-page">
      <PageHeading
        description="Review unsubmitted student work saved during or after a test, when authorized."
        eyebrow="Teacher review"
        title="Student drafts"
      />

      <div className="drafts-integration-notice" role="status">Drafts are loaded read-only for one authorized test at a time. Source is shown only when returned by the Teacher service.</div>

      <Card className="drafts-card">
        <div className="drafts-toolbar">
          <div className="problem-bank-toolbar__heading">
            <h2>Unsubmitted drafts</h2>
            <p>Search the documented student and problem identifiers.</p>
          </div>
          <label className="problem-bank-filter" htmlFor="teacher-drafts-test"><span>Test</span><select id="teacher-drafts-test" onChange={(event) => { setTestId(event.currentTarget.value); setCursor('') }} value={testId}><option value="">Select a test</option>{tests.state.status === 'loaded' ? tests.state.data.items.map((test) => <option key={test.id} value={test.id}>{test.title}</option>) : null}</select></label>
          <label className="problem-bank-filter" htmlFor="teacher-drafts-student"><span>Student ID</span><input id="teacher-drafts-student" onChange={(event) => { setStudentId(event.currentTarget.value); setCursor('') }} value={studentId} /></label>
          <label className="problem-bank-filter" htmlFor="teacher-drafts-problem"><span>Problem ID</span><input id="teacher-drafts-problem" onChange={(event) => { setProblemId(event.currentTarget.value); setCursor('') }} value={problemId} /></label>
          <label className="problem-bank-filter drafts-search" htmlFor="teacher-drafts-search">
            <span>Search by student ID or problem ID</span>
            <input
              autoComplete="off"
              id="teacher-drafts-search"
              onChange={(event) => setQuery(event.currentTarget.value)}
              placeholder="Enter a student or problem ID"
              type="search"
              value={query}
            />
          </label>
        </div>

        {drafts.state.status === 'loading' ? <p className="teacher-integration-notice" role="status">Loading drafts…</p> : null}
        {drafts.state.status === 'error' || drafts.state.status === 'unavailable' ? <p className="admin-error-notice" role="alert">{drafts.state.message}</p> : null}
        {testId && drafts.state.status === 'loaded' && filteredDrafts.length > 0 ? (
          <div aria-label="Unsubmitted student drafts" className="problem-table-scroll" role="region" tabIndex={0}>
            <table className="problem-table drafts-table">
              <caption className="visually-hidden">Student and problem identifiers, language and last saved time for unsubmitted drafts</caption>
              <thead>
                <tr>
                  <th scope="col">Student ID</th>
                  <th scope="col">Problem ID</th>
                  <th scope="col">Language</th>
                  <th scope="col">Last saved</th>
                </tr>
              </thead>
              <tbody>
                {filteredDrafts.map((draft) => (
                  <tr key={`${draft.studentId}-${draft.problemId}-${draft.language}`}>
                    <th className="problem-table__title" scope="row">{draft.studentId}</th>
                    <td>{draft.problemId}</td>
                    <td>{draft.language}</td>
                    <td><time dateTime={draft.savedAt}>{draft.savedAt}</time></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="problem-bank-empty" role="status">
            <span aria-hidden="true" className="problem-bank-empty__mark">CV</span>
            <h3>{hasSearch ? 'No matching drafts' : 'No draft records loaded'}</h3>
            <p>{hasSearch
              ? 'No loaded draft records match this student or problem ID.'
              : testId ? 'No unsubmitted drafts were returned for this test.' : 'Select an authorized test to load its drafts.'}</p>
          </div>
        )}
        {drafts.state.status === 'loaded' && drafts.state.data.nextCursor ? <button className="ui-button ui-button--secondary" onClick={() => setCursor(drafts.state.status === 'loaded' ? drafts.state.data.nextCursor ?? '' : '')} type="button">Next page</button> : null}
      </Card>

      <p className="drafts-policy-note">
        Q1 teacher-access scope and Q2–Q4 expiry handling remain unresolved. This page does not change, publish, delete or automatically submit draft work.
      </p>
    </div>
  )
}
