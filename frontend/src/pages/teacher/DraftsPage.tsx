import { useMemo, useState } from 'react'
import { PageHeading } from '../../components/common/PageHeading'
import { Card } from '../../components/ui/Card'
import { filterTeacherDrafts, type TeacherDraftSummary } from './draftsModel'

// The draft endpoint is test-scoped; this route has no test context and no global records are fabricated.
const drafts: TeacherDraftSummary[] = []

export function DraftsPage() {
  const [query, setQuery] = useState('')
  const filteredDrafts = useMemo(() => filterTeacherDrafts(drafts, query), [query])
  const hasSearch = Boolean(query.trim())

  return (
    <div className="page-stack teacher-drafts-page">
      <PageHeading
        description="Review unsubmitted student work saved during or after a test, when authorized."
        eyebrow="Teacher review"
        title="Student drafts"
      />

      <div className="drafts-integration-notice" role="status">
        <strong>Read-only listing · integration pending.</strong> The documented drafts endpoint requires a test ID; this route has no test context. Records will appear after an authorized, test-scoped backend connection is available.
      </div>

      <Card className="drafts-card">
        <div className="drafts-toolbar">
          <div className="problem-bank-toolbar__heading">
            <h2>Unsubmitted drafts</h2>
            <p>Search the documented student and problem identifiers.</p>
          </div>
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

        {filteredDrafts.length > 0 ? (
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
              : 'Draft records are unavailable until a test-scoped, staff-authorized data source is connected. No sample drafts or statistics are displayed.'}</p>
          </div>
        )}
      </Card>

      <p className="drafts-policy-note">
        Q1 teacher-access scope and Q2–Q4 expiry handling remain unresolved. This page does not change, publish, delete or automatically submit draft work.
      </p>
    </div>
  )
}
