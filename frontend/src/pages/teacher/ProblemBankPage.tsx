import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '../../components/ui/Card'
import { PageHeading } from '../../components/common/PageHeading'

type PublicationStatus = 'Draft' | 'Published' | 'Archived'

type ProblemSummary = {
  id: string
  title: string
  difficulty: string
  marks: number
  testCaseCount: number
  status: PublicationStatus
}

// Deliberately empty until the approved backend connection is available.
const problems: ProblemSummary[] = []

export function ProblemBankPage() {
  const [titleQuery, setTitleQuery] = useState('')
  const [difficultyQuery, setDifficultyQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | PublicationStatus>('all')

  const filteredProblems = useMemo(() => {
    const normalizedTitle = titleQuery.trim().toLocaleLowerCase()
    const normalizedDifficulty = difficultyQuery.trim().toLocaleLowerCase()

    return problems.filter((problem) => {
      const matchesTitle = problem.title.toLocaleLowerCase().includes(normalizedTitle)
      const matchesDifficulty = problem.difficulty.toLocaleLowerCase().includes(normalizedDifficulty)
      const matchesStatus = statusFilter === 'all' || problem.status === statusFilter
      return matchesTitle && matchesDifficulty && matchesStatus
    })
  }, [titleQuery, difficultyQuery, statusFilter])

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
                onChange={(event) => setTitleQuery(event.currentTarget.value)}
                placeholder="Search problem titles"
                type="search"
                value={titleQuery}
              />
            </label>
            <label className="problem-bank-filter">
              <span>Difficulty</span>
              <input
                autoComplete="off"
                onChange={(event) => setDifficultyQuery(event.currentTarget.value)}
                placeholder="Any difficulty"
                type="search"
                value={difficultyQuery}
              />
            </label>
            <label className="problem-bank-filter">
              <span>Publication status</span>
              <select
                onChange={(event) => setStatusFilter(event.currentTarget.value as 'all' | PublicationStatus)}
                value={statusFilter}
              >
                <option value="all">All statuses</option>
                <option value="Draft">Draft</option>
                <option value="Published">Published</option>
                <option value="Archived">Archived</option>
              </select>
            </label>
          </div>
        </div>

        {filteredProblems.length > 0 ? (
          <div className="problem-table-scroll" role="region" aria-label="Problems" tabIndex={0}>
            <table className="problem-table">
              <caption className="visually-hidden">Problem bank records and available actions</caption>
              <thead>
                <tr>
                  <th scope="col">Problem</th>
                  <th scope="col">Difficulty</th>
                  <th scope="col">Marks</th>
                  <th scope="col">Test cases</th>
                  <th scope="col">Publication status</th>
                  <th scope="col"><span className="visually-hidden">Available actions</span></th>
                </tr>
              </thead>
              <tbody>
                {filteredProblems.map((problem) => (
                  <tr key={problem.id}>
                    <th className="problem-table__title" scope="row">{problem.title}</th>
                    <td>{problem.difficulty}</td>
                    <td>{problem.marks}</td>
                    <td>{problem.testCaseCount}</td>
                    <td><span className={`problem-status problem-status--${problem.status.toLowerCase()}`}>{problem.status}</span></td>
                    <td>
                      <div className="problem-row-actions">
                        <Link aria-label={`Edit ${problem.title}`} className="text-link" to={`/teacher/problems/${problem.id}/edit`}>Edit</Link>
                        <Link aria-label={`Manage test cases for ${problem.title}`} className="text-link" to={`/teacher/problems/${problem.id}/cases`}>Test cases</Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="problem-bank-empty" role="status">
            <span aria-hidden="true" className="problem-bank-empty__mark">CV</span>
            <h3>{hasFilters ? 'No matching problems' : 'Your problem bank is ready'}</h3>
            <p>
              {hasFilters
                ? 'No loaded problem records match the current search and filters.'
                : 'Problem records will appear here after the backend is connected. No sample records are displayed.'}
            </p>
            {!hasFilters ? (
              <Link className="text-link" to="/teacher/problems/new">Start with a new problem</Link>
            ) : null}
          </div>
        )}
      </Card>
    </div>
  )
}
