import { formatDate } from '../../utils/display'
import { useCallback, useMemo, useState } from 'react'
import { PageHeading } from '../../components/common/PageHeading'
import { Card } from '../../components/ui/Card'
import { filterTeacherDrafts, type TeacherDraftSummary } from './draftsModel'
import { loadTeacherDrafts } from '../../api/teacherReview'
import { loadTeacherEligibleTests } from '../../api/teacherContracts'
import { useRemoteLoader } from '../../api/useRemoteResource'
import { compactIdentifier } from '../../utils/display'

export function DraftsPage() {
  const [query, setQuery] = useState('')
  const [testId, setTestId] = useState('')
  const [cursor, setCursor] = useState('')
  const [studentId, setStudentId] = useState('')
  const [problemId, setProblemId] = useState('')
  // Use the same owner-scoped, paginated lifecycle loader as Analytics and
  // Standings. Passing the loader key directly to loadTeacherTestPage would
  // request a literal path such as "teacher-draft-tests" and return no tests.
  const tests = useRemoteLoader('teacher-draft-tests', async (_key, signal) => loadTeacherEligibleTests(signal))
  const loadDrafts = useCallback(async (_key: string, signal: AbortSignal) => testId ? loadTeacherDrafts(testId, { cursor, studentId, problemId }, signal) : ({ items: [], nextCursor: null }), [testId, cursor, studentId, problemId])
  const drafts = useRemoteLoader(`${testId}|${cursor}|${studentId}|${problemId}`, loadDrafts)
  const filteredDrafts = useMemo(() => filterTeacherDrafts(drafts.state.status === 'loaded' ? drafts.state.data.items : [] as TeacherDraftSummary[], query), [drafts.state, query])
  const hasSearch = Boolean(query.trim())

  return (
    <div className="page-stack teacher-drafts-page">
      <PageHeading
        description="Review saved drafts for a selected assessment."
        eyebrow="Teacher review"
        title="Student drafts"
      />

      <Card className="drafts-card">
        <div className="drafts-toolbar">
          <div className="problem-bank-toolbar__heading">
            <h2>Unsubmitted drafts</h2>
            <p>Review saved work that has not been submitted.</p>
          </div>
          <label className="problem-bank-filter" htmlFor="teacher-drafts-test"><span>Assessment</span><select disabled={tests.state.status !== 'loaded' || !tests.state.data.length} id="teacher-drafts-test" onChange={(event) => { setTestId(event.currentTarget.value); setCursor('') }} value={testId}><option value="">Choose an assessment</option>{tests.state.status === 'loaded' ? tests.state.data.map((test) => <option key={test.id} value={test.id}>{test.title}</option>) : null}</select></label>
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

        {tests.state.status === 'loading' ? <p className="teacher-integration-notice" role="status">Loading assessments…</p> : null}
        {tests.state.status === 'error' || tests.state.status === 'unavailable' ? <div className="analytics-error" role="alert">{tests.state.message}<button className="ui-button ui-button--secondary" onClick={() => tests.refresh()} type="button">Try again</button></div> : null}
        {tests.state.status === 'loaded' && !tests.state.data.length ? <div className="problem-bank-empty" role="status"><span aria-hidden="true" className="problem-bank-empty__mark">CV</span><h3>No assessments available</h3><p>Published assessments owned by you will appear here.</p></div> : null}
        {testId && drafts.state.status === 'loading' ? <p className="teacher-integration-notice" role="status">Loading saved work…</p> : null}
        {drafts.state.status === 'error' || drafts.state.status === 'unavailable' ? <div className="analytics-error" role="alert">{drafts.state.message}<button className="ui-button ui-button--secondary" onClick={() => drafts.refresh()} type="button">Try again</button></div> : null}
        {testId && drafts.state.status === 'loaded' && filteredDrafts.length > 0 ? (
          <div aria-label="Unsubmitted student drafts" className="problem-table-scroll" role="region" tabIndex={0}>
            <table className="problem-table drafts-table">
              <caption className="visually-hidden">Saved student work, language and last saved time</caption>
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
                    <th className="problem-table__title" scope="row"><code title={draft.studentId}>{compactIdentifier(draft.studentId)}</code></th>
                    <td><code title={draft.problemId}>{compactIdentifier(draft.problemId)}</code></td>
                    <td>{draft.language}</td>
                    <td><time dateTime={draft.savedAt}>{formatDate(draft.savedAt)}</time></td>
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
              : testId ? 'No unsubmitted drafts were returned for this assessment.' : 'Choose an assessment to load its saved work.'}</p>
          </div>
        )}
        {drafts.state.status === 'loaded' && drafts.state.data.nextCursor ? <button className="ui-button ui-button--secondary" onClick={() => setCursor(drafts.state.status === 'loaded' ? drafts.state.data.nextCursor ?? '' : '')} type="button">Next page</button> : null}
      </Card>

      <p className="drafts-policy-note">Saved work is read-only here. It cannot be changed, published, deleted or submitted from this page.</p>
    </div>
  )
}
