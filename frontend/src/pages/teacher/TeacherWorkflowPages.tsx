import Editor from '@monaco-editor/react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { PageHeading } from '../../components/common/PageHeading'
import { FormField } from '../../components/forms/FormField'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'

const languageOptions = ['Python', 'C++', 'JavaScript'] as const

export function EditProblemPage() {
  const { problemId } = useParams<{ problemId: string }>()
  return (
    <WorkflowUnavailablePage
      title="Edit problem"
      description={`Problem ${problemId} requires a staff-authorized problem read before it can be edited.`}
      fields={['title and statementMarkdown', 'inputFormat, outputFormat and constraints', 'difficulty and tags', 'limits, marks, starters and markingNotes', 'comparison, case scoring and judge weights']}
      action="Save changes — unavailable"
    />
  )
}

type LocalCaseDraft = { visibility: 'public' | 'hidden' | ''; input: string; expected: string; weight: string }
const emptyCaseDraft: LocalCaseDraft = { visibility: '', input: '', expected: '', weight: '' }

export function ProblemCasesPage() {
  const { problemId } = useParams<{ problemId: string }>()
  const [draft, setDraft] = useState<LocalCaseDraft>({ ...emptyCaseDraft })
  const [cases, setCases] = useState<LocalCaseDraft[]>([])
  const [importFileName, setImportFileName] = useState('')

  return (
    <div className="page-stack teacher-authoring-page">
      <PageHeading description="Manage public and hidden case fields for a problem version." eyebrow="Teacher authoring" title="Problem test cases" />
      <div className="teacher-integration-notice" role="status">Problem {problemId} is not loaded. Case edits below are temporary in-page drafts only; nothing is sent, saved, imported or published.</div>
      <Card className="teacher-authoring-card">
        <div className="teacher-authoring-heading"><h2>Add a case draft</h2><p>Confirmed case fields are visibility, input, expected output and weight. Version checks and platform verification require backend integration.</p></div>
        <FormField id="case-visibility" label="Visibility">
          <select id="case-visibility" onChange={(event) => setDraft((current) => ({ ...current, visibility: event.currentTarget.value as LocalCaseDraft['visibility'] }))} value={draft.visibility}>
            <option value="">Choose visibility</option><option value="public">Public</option><option value="hidden">Hidden</option>
          </select>
        </FormField>
        <FormField id="case-input" label="Input"><textarea id="case-input" onChange={(event) => setDraft((current) => ({ ...current, input: event.currentTarget.value }))} rows={4} value={draft.input} /></FormField>
        <FormField id="case-expected" label="Expected output"><textarea id="case-expected" onChange={(event) => setDraft((current) => ({ ...current, expected: event.currentTarget.value }))} rows={4} value={draft.expected} /></FormField>
        <FormField id="case-weight" label="Case weight"><input id="case-weight" min="0" onChange={(event) => setDraft((current) => ({ ...current, weight: event.currentTarget.value }))} step="any" type="number" value={draft.weight} /></FormField>
        <div className="teacher-action-row">
          <Button onClick={() => { setCases((current) => [...current, draft]); setDraft({ ...emptyCaseDraft }) }} type="button">Add to temporary list</Button>
          <Button disabled type="button" variant="secondary">Save case changes — unavailable</Button>
        </div>
        {cases.length > 0 ? (
          <section aria-label="Temporary case drafts" className="temporary-case-list">
            <h3>Temporary case drafts ({cases.length})</h3>
            {cases.map((item, index) => (
              <article className="temporary-case" key={`${index}-${item.visibility}`}>
                <div><strong>Case draft {index + 1}</strong><span>{item.visibility || 'Visibility not selected'}</span></div>
                <pre><b>Input</b>{'\n'}{item.input || 'Empty'}{'\n\n'}<b>Expected output</b>{'\n'}{item.expected || 'Empty'}</pre>
                <p>Weight: {item.weight || 'Not entered'}</p>
                <Button onClick={() => setCases((current) => current.filter((_, caseIndex) => caseIndex !== index))} type="button" variant="ghost">Remove temporary draft</Button>
              </article>
            ))}
          </section>
        ) : <div className="problem-bank-empty" role="status"><h3>No temporary case drafts</h3><p>Loaded problem cases will appear after authorized integration.</p></div>}
      </Card>
      <Card className="teacher-authoring-card">
        <div className="teacher-authoring-heading"><h2>Bulk case import</h2><p>ZIP, JSON and CSV are documented formats. The upload layout and safe limits are not available here.</p></div>
        <FormField id="case-import-file" label="Choose a case file">
          <input accept=".zip,.json,.csv,application/json,text/csv,application/zip" id="case-import-file" onChange={(event) => setImportFileName(event.currentTarget.files?.[0]?.name ?? '')} type="file" />
        </FormField>
        {importFileName ? <p className="form-field__message">Selected locally: {importFileName}. It has not been uploaded.</p> : null}
        <Button disabled type="button" variant="secondary">Import — unavailable</Button>
      </Card>
    </div>
  )
}

export function ProblemReferencePage() {
  const { problemId } = useParams<{ problemId: string }>()
  const [language, setLanguage] = useState('')
  const [source, setSource] = useState('')
  return (
    <div className="page-stack teacher-authoring-page">
      <PageHeading description="Provide a correct reference solution and review reference-derived case suggestions." eyebrow="Teacher authoring" title="Reference and case suggestions" />
      <div className="teacher-integration-notice" role="status">Problem {problemId} is not loaded. Reference execution, verification and AI suggestions require backend services; entered source stays in this page only.</div>
      <Card className="teacher-authoring-card">
        <FormField id="reference-language" label="Language">
          <select id="reference-language" onChange={(event) => setLanguage(event.currentTarget.value)} value={language}>
            <option value="">Select language</option>{languageOptions.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
        </FormField>
        <div className="teacher-monaco-frame"><Editor aria-label="Reference source editor" height="22rem" language={language === 'C++' ? 'cpp' : language.toLowerCase() || 'plaintext'} onChange={(value) => setSource(value ?? '')} options={{ automaticLayout: true, minimap: { enabled: false }, readOnly: false, scrollBeyondLastLine: false }} value={source} /></div>
        <p className="form-field__message">{source.length} source characters held in page memory. No reference solution has been submitted or verified.</p>
        <div className="teacher-action-row"><Button disabled title="Reference execution service is unavailable" type="button">Submit reference — unavailable</Button><Button disabled title="Requires a passing verification for every case" type="button" variant="secondary">Verify all cases — unavailable</Button></div>
      </Card>
      <Card className="teacher-authoring-card">
        <div className="teacher-authoring-heading"><h2>Suggested case candidates</h2><p>Suggestions may only be accepted after verified reference execution and individual teacher approval.</p></div>
        <div className="problem-bank-empty" role="status"><h3>No candidates loaded</h3><p>No candidate inputs or expected outputs are fabricated.</p></div>
        <Button disabled type="button" variant="secondary">Request suggestions — unavailable</Button>
      </Card>
    </div>
  )
}

export function TeacherTestOverviewPage() {
  const { testId } = useParams<{ testId: string }>()
  return (
    <div className="page-stack teacher-authoring-page">
      <PageHeading actions={<Link className="ui-button ui-button--secondary" to={`/teacher/tests/${testId}/participants`}>Participants</Link>} description="Review documented test settings and independent release state." eyebrow="Teacher workspace" title="Test overview" />
      <div className="teacher-integration-notice" role="status">Test {testId} is not loaded. This view does not infer schedule state, release state or participant progress.</div>
      <Card className="teacher-authoring-card">
        <div className="teacher-authoring-heading"><h2>Test configuration</h2><p>Configuration will be loaded from the test-scoped API after integration.</p></div>
        <DefinitionList items={['Title and version', 'Opening and closing time', 'Duration and allowed languages', 'Selected published problem versions and per-problem submission caps', 'Scoring mode, selection and optional penalty', 'Join mode and protected access settings', 'Standings and AI feedback settings']} />
      </Card>
      <Card className="teacher-authoring-card">
        <div className="teacher-authoring-heading"><h2>Results and standings release</h2><p>Results and enabled standings have separate release controls.</p></div>
        <DefinitionList items={['Results release state', 'Standings enabled/released state', 'Release timestamps']} />
        <div className="teacher-action-row"><Button disabled type="button">Release results — unavailable</Button><Button disabled type="button" variant="secondary">Release standings — unavailable</Button></div>
      </Card>
    </div>
  )
}

export function TeacherParticipantsPage() {
  const { testId } = useParams<{ testId: string }>()
  return <WorkflowUnavailablePage title="Participants" description={`Participation and assignment records for test ${testId} are not loaded.`} fields={['Student ID', 'Assignment or code-join state', 'Start time', 'Server deadline']} action="Manage assignments — backend integration pending" />
}

export function TeacherStandingsPage() {
  return <WorkflowUnavailablePage title="Standings" description="Staff standings and student standings release are test-scoped." fields={['Rank and shared ties', 'Student alias', 'Totals subject to result release', 'Standings release state']} action="No standing data is available" />
}

export function TeacherAnalyticsPage() {
  return <WorkflowUnavailablePage title="Analytics" description="Documented statistics are computed per test and optionally per problem." fields={['Acceptance rate', 'Average score', 'Score distribution', 'Most common verdicts']} action="No analytics are available" />
}

function WorkflowUnavailablePage({ title, description, fields, action }: { title: string; description: string; fields: string[]; action: string }) {
  return (
    <div className="page-stack teacher-authoring-page">
      <PageHeading description={description} eyebrow="Teacher workspace" title={title} />
      <Card className="teacher-authoring-card">
        <div className="teacher-integration-notice" role="status">This workflow requires staff-authorized backend data. No records, statistics or success outcomes are fabricated.</div>
        <div className="teacher-workflow-fields"><h2>Documented information</h2><ul>{fields.map((field) => <li key={field}>{field}</li>)}</ul></div>
        <Button disabled type="button" variant="secondary">{action}</Button>
      </Card>
    </div>
  )
}

function DefinitionList({ items }: { items: string[] }) {
  return <ul className="teacher-workflow-list">{items.map((item) => <li key={item}>{item}<span>Unavailable until integration</span></li>)}</ul>
}
