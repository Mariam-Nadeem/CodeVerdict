import Editor from '@monaco-editor/react'
import { useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { PageHeading } from '../../components/common/PageHeading'
import { FormField } from '../../components/forms/FormField'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { parseTeacherTestConfiguration } from '../../api/teacherContracts'
import { parseTeacherProblemDetail, type TeacherProblemDetail } from '../../api/teacherContracts'
import { useRemoteResource } from '../../api/useRemoteResource'
import { ApiError, apiPatch, apiPost, apiPostForm } from '../../api/client'
import { parseTeacherCasePage } from '../../api/teacherReview'
import { updateCaseDraftField, updateCaseVisibility, type LocalCaseDraft } from './problemCasesModel'

const languageOptions = ['Python', 'C++', 'JavaScript'] as const

export function EditProblemPage() {
  const { problemId } = useParams<{ problemId: string }>()
  const resource = useRemoteResource(`/problems/${encodeURIComponent(problemId ?? '')}`, parseTeacherProblemDetail)
  return (
    <div className="page-stack teacher-authoring-page"><PageHeading description="Edit the current problem draft using its optimistic version." eyebrow="Teacher authoring" title="Edit problem" />
      {resource.state.status === 'loading' ? <p aria-live="polite" className="teacher-integration-notice">Loading your problem…</p> : null}
      {resource.state.status === 'error' || resource.state.status === 'unavailable' ? <p className="admin-error-notice" role="alert">{resource.state.message}</p> : null}
      {resource.state.status === 'loaded' ? <ProblemEditForm key={`${resource.state.data.id}-${resource.state.data.version}`} problem={resource.state.data} /> : null}
    </div>
  )
}

function ProblemEditForm({ problem }: { problem: TeacherProblemDetail }) {
  const [version, setVersion] = useState(problem.version)
  const [title, setTitle] = useState(problem.title)
  const [difficulty, setDifficulty] = useState(problem.difficulty)
  const [tags, setTags] = useState(problem.tags.join(', '))
  const [statement, setStatement] = useState(problem.statementMarkdown)
  const [inputFormat, setInputFormat] = useState(problem.inputFormat)
  const [outputFormat, setOutputFormat] = useState(problem.outputFormat)
  const [constraints, setConstraints] = useState(problem.constraints)
  const [timeMs, setTimeMs] = useState(String(problem.timeMs))
  const [memoryMiB, setMemoryMiB] = useState(String(problem.memoryMiB))
  const [marks, setMarks] = useState(String(problem.marks))
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(''); setNotice('')
    const numeric = [Number(timeMs), Number(memoryMiB), Number(marks)]
    if (!numeric.every((value) => Number.isFinite(value) && value > 0) || !Number.isInteger(numeric[0]) || !Number.isInteger(numeric[1])) { setError('Enter positive time and memory limits and a positive marks value.'); setBusy(false); return }
    try {
      const result = await apiPatch<{ version: number }>('/problems/' + encodeURIComponent(problem.id), { version, title, difficulty, tags: tags.split(',').map((tag) => tag.trim()).filter(Boolean), statementMarkdown: statement, inputFormat, outputFormat, constraints, timeMs: numeric[0], memoryMiB: numeric[1], marks: numeric[2] })
      if (typeof result.version !== 'number') throw new Error('The service returned an unsupported problem version.')
      setVersion(result.version)
      setNotice(`The backend saved version ${result.version} as the current problem draft.`)
    } catch (reason) { setError(reason instanceof ApiError ? reason.message : reason instanceof Error ? reason.message : 'The problem update failed.') }
    finally { setBusy(false) }
  }
  return <Card className="teacher-authoring-card"><div className="teacher-integration-notice" role="status">Current status: {problem.status}, version {version}. Saving creates a new draft version; this does not verify or publish the problem.</div><form onSubmit={(event) => void save(event)}>
    <FormField id="edit-problem-title" label="Problem title"><input id="edit-problem-title" onChange={(event) => setTitle(event.currentTarget.value)} required value={title} /></FormField>
    <FormField id="edit-problem-difficulty" label="Difficulty"><input id="edit-problem-difficulty" onChange={(event) => setDifficulty(event.currentTarget.value)} value={difficulty} /></FormField>
    <FormField id="edit-problem-tags" label="Tags" hint="Separate tags with commas."><input id="edit-problem-tags" onChange={(event) => setTags(event.currentTarget.value)} value={tags} /></FormField>
    <FormField id="edit-problem-statement" label="Problem statement (Markdown)"><textarea id="edit-problem-statement" onChange={(event) => setStatement(event.currentTarget.value)} rows={12} value={statement} /></FormField>
    <div className="problem-details-grid__pair"><FormField id="edit-problem-input" label="Input format"><textarea id="edit-problem-input" onChange={(event) => setInputFormat(event.currentTarget.value)} rows={5} value={inputFormat} /></FormField><FormField id="edit-problem-output" label="Output format"><textarea id="edit-problem-output" onChange={(event) => setOutputFormat(event.currentTarget.value)} rows={5} value={outputFormat} /></FormField></div>
    <FormField id="edit-problem-constraints" label="Constraints"><textarea id="edit-problem-constraints" onChange={(event) => setConstraints(event.currentTarget.value)} rows={5} value={constraints} /></FormField>
    <div className="problem-details-grid__pair"><FormField id="edit-problem-time" label="Time limit (ms)"><input id="edit-problem-time" min="1" onChange={(event) => setTimeMs(event.currentTarget.value)} type="number" value={timeMs} /></FormField><FormField id="edit-problem-memory" label="Memory limit (MiB)"><input id="edit-problem-memory" min="1" onChange={(event) => setMemoryMiB(event.currentTarget.value)} type="number" value={memoryMiB} /></FormField><FormField id="edit-problem-marks" label="Marks"><input id="edit-problem-marks" min="0" onChange={(event) => setMarks(event.currentTarget.value)} step="any" type="number" value={marks} /></FormField></div>
    {error ? <p className="admin-error-notice" role="alert">{error}</p> : null}{notice ? <p className="admin-success-notice" role="status">{notice}</p> : null}<Button disabled={busy} type="submit">{busy ? 'Saving…' : 'Save new draft version'}</Button>
  </form></Card>
}

const emptyCaseDraft: LocalCaseDraft = { visibility: '', input: '', expected: '', weight: '' }


export function ProblemCasesPage() {
  const { problemId } = useParams<{ problemId: string }>()
  const casesResource = useRemoteResource(`/problems/${encodeURIComponent(problemId ?? '')}/cases?limit=100`, parseTeacherCasePage)
  const [draft, setDraft] = useState<LocalCaseDraft>({ ...emptyCaseDraft })
  const [edge, setEdge] = useState(false)
  const [maxSize, setMaxSize] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [importFile, setImportFile] = useState<File | null>(null)

  async function addCase() {
    if (!problemId || casesResource.state.status !== 'loaded' || !draft.visibility || !draft.weight.trim()) return
    const weight = Number(draft.weight)
    if (!Number.isFinite(weight) || weight < 0) { setMessage('Enter a nonnegative case weight.'); return }
    setBusy(true); setMessage('')
    try {
      await apiPost(`/problems/${encodeURIComponent(problemId)}/cases`, { version: casesResource.state.data.version, visibility: draft.visibility, input: draft.input, expected: draft.expected, weight, edge: draft.visibility === 'hidden' && edge, maxSize: draft.visibility === 'hidden' && maxSize })
      setDraft({ ...emptyCaseDraft }); setEdge(false); setMaxSize(false)
      setMessage('The backend added the case to a new problem draft version.')
      casesResource.refresh()
    } catch (error) { setMessage(error instanceof ApiError ? error.message : 'The case could not be added by the service.') }
    finally { setBusy(false) }
  }

  async function importCases() {
    if (!problemId || !importFile || casesResource.state.status !== 'loaded') return
    if (importFile.size > 1_048_576) { setMessage('The selected case file exceeds the backend limit of 1 MiB.'); return }
    setBusy(true); setMessage('')
    try {
      const form = new FormData()
      form.append('file', importFile)
      const response = await apiPostForm<{ ids: string[]; version: number }>(`/problems/${encodeURIComponent(problemId)}/cases/import`, form, undefined, casesResource.state.data.version)
      setImportFile(null)
      setMessage(`The backend imported ${response.ids.length} cases and created problem version ${response.version}.`)
      casesResource.refresh()
    } catch (error) { setMessage(error instanceof ApiError ? error.message : 'The case import could not be completed.') }
    finally { setBusy(false) }
  }

  return (
    <div className="page-stack teacher-authoring-page">
      <PageHeading description="Manage public and hidden case fields for a problem version." eyebrow="Teacher authoring" title="Problem test cases" />
      <div className="teacher-integration-notice" role="status">Cases are loaded and added through the owner-scoped API. Hidden case contents are available in this authorized Teacher page and are not requested by Student views.</div>
      <Card className="teacher-authoring-card">
        <div className="teacher-authoring-heading"><h2>Add a test case</h2><p>Adding a case uses the current problem version. The API creates a new draft version.</p></div>
        <FormField id="case-visibility" label="Visibility">
          <select id="case-visibility" onChange={(event) => {
            const selectedVisibility = event.currentTarget.value
            setDraft((current) => updateCaseVisibility(current, selectedVisibility))
          }} value={draft.visibility}>
            <option value="">Choose visibility</option><option value="public">Public</option><option value="hidden">Hidden</option>
          </select>
        </FormField>
        <FormField id="case-input" label="Input"><textarea id="case-input" onChange={(event) => {
          const value = event.currentTarget.value
          setDraft((current) => updateCaseDraftField(current, 'input', value))
        }} rows={4} value={draft.input} /></FormField>
        <FormField id="case-expected" label="Expected output"><textarea id="case-expected" onChange={(event) => {
          const value = event.currentTarget.value
          setDraft((current) => updateCaseDraftField(current, 'expected', value))
        }} rows={4} value={draft.expected} /></FormField>
        <FormField id="case-weight" label="Case weight"><input id="case-weight" min="0" onChange={(event) => {
          const value = event.currentTarget.value
          setDraft((current) => updateCaseDraftField(current, 'weight', value))
        }} step="any" type="number" value={draft.weight} /></FormField>
        {draft.visibility === 'hidden' ? <div className="test-choice-grid"><label className="test-choice"><input checked={edge} onChange={(event) => setEdge(event.currentTarget.checked)} type="checkbox" /><span>Edge case</span></label><label className="test-choice"><input checked={maxSize} onChange={(event) => setMaxSize(event.currentTarget.checked)} type="checkbox" /><span>Maximum-size case</span></label></div> : null}
        <div className="teacher-action-row"><Button disabled={busy || casesResource.state.status !== 'loaded' || !draft.visibility || !draft.weight.trim()} onClick={() => void addCase()} type="button">{busy ? 'Adding case…' : 'Add case to draft'}</Button></div>
        {message ? <p className={message.includes('could not') || message.startsWith('Enter') ? 'admin-error-notice' : 'form-field__message'} role={message.includes('could not') || message.startsWith('Enter') ? 'alert' : 'status'}>{message}</p> : null}
        {casesResource.state.status === 'loading' ? <p aria-live="polite" className="teacher-integration-notice">Loading staff-authorized cases…</p> : null}
        {casesResource.state.status === 'error' || casesResource.state.status === 'unavailable' ? <p className="admin-error-notice" role="alert">{casesResource.state.message}</p> : null}
        {casesResource.state.status === 'loaded' ? casesResource.state.data.items.length ? <section aria-label="Problem cases" className="temporary-case-list"><h3>Cases · version {casesResource.state.data.version}</h3>{casesResource.state.data.items.map((item) => <article className="temporary-case" key={item.id}><div><strong>{item.id}</strong><span>{item.visibility}{item.edge ? ' · edge' : ''}{item.maxSize ? ' · maximum-size' : ''}</span></div><pre><b>Input</b>{'\n'}{item.input}{'\n\n'}<b>Expected output</b>{'\n'}{item.expected}</pre><p>Weight: {item.weight}</p></article>)}</section> : <div className="problem-bank-empty" role="status"><h3>No cases returned</h3><p>The service returned no case records for this problem.</p></div> : null}
      </Card>
      <Card className="teacher-authoring-card">
        <div className="teacher-authoring-heading"><h2>Bulk case import</h2><p>Upload formats and limits are enforced by the backend import route; import controls are not wired in this pass.</p></div>
        <FormField id="case-import-file" label="Choose a case file">
          <input accept=".zip,.json,.csv,application/json,text/csv,application/zip" id="case-import-file" onChange={(event) => setImportFile(event.currentTarget.files?.[0] ?? null)} type="file" />
        </FormField>
        {importFile ? <p className="form-field__message">Selected locally: {importFile.name} ({importFile.size} bytes). The backend accepts JSON arrays, CSV rows, or a ZIP containing one `cases.json` or `cases.csv` file.</p> : null}
        <Button disabled={busy || !importFile || casesResource.state.status !== 'loaded'} onClick={() => void importCases()} type="button" variant="secondary">{busy ? 'Importing…' : 'Import cases'}</Button>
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
  const resource = useRemoteResource(`/teacher/tests/${encodeURIComponent(testId ?? '')}`, parseTeacherTestConfiguration)
  return (
    <div className="page-stack teacher-authoring-page">
      <PageHeading actions={<Link className="ui-button ui-button--secondary" to={`/teacher/tests/${testId}/participants`}>Participants</Link>} description="Review settings returned by the owner-scoped Teacher test API." eyebrow="Teacher workspace" title={resource.state.status === 'loaded' ? resource.state.data.title : 'Test overview'} />
      {resource.state.status === 'loading' ? <div className="teacher-integration-notice" aria-live="polite" role="status">Loading your test configuration…</div> : null}
      {resource.state.status === 'error' || resource.state.status === 'unavailable' ? <div className="admin-error-notice" role="alert">{resource.state.message}</div> : null}
      <Card className="teacher-authoring-card">
        <div className="teacher-authoring-heading"><h2>Test configuration</h2><p>Access codes and passwords are not rendered from the response.</p></div>
        {resource.state.status === 'loaded' ? <DefinitionList items={[
          `Version ${resource.state.data.version} · ${resource.state.data.status}`,
          `Window: ${resource.state.data.opensAt} — ${resource.state.data.closesAt}`,
          `Duration: ${resource.state.data.durationSeconds} seconds`,
          `Allowed languages: ${resource.state.data.allowedLanguages.join(', ') || 'None'}`,
          `Published problem version IDs: ${resource.state.data.problemVersionIds.join(', ') || 'None'}`,
          `Per-problem submission caps: ${Object.entries(resource.state.data.submissionCaps).map(([id, cap]) => `${id}: ${cap}`).join('; ') || 'None'}`,
          `Scoring: ${resource.state.data.scoring}; selection: ${resource.state.data.selection}; wrong-attempt penalty: ${resource.state.data.wrongPenalty ?? 'None'}`,
          `Join mode: ${resource.state.data.joinMode}; password required: ${resource.state.data.passwordRequired ? 'Yes' : 'No'}`,
          `Assigned student IDs: ${resource.state.data.assignedStudentIds.join(', ') || 'None'}`,
          `Standings enabled: ${resource.state.data.standingsEnabled ? 'Yes' : 'No'}; AI feedback enabled: ${resource.state.data.allowAiFeedback ? 'Yes' : 'No'}`,
        ]} /> : null}
      </Card>
      <Card className="teacher-authoring-card">
        <div className="teacher-authoring-heading"><h2>Results and standings release</h2><p>The backend currently keeps tests as drafts and blocks publication, so no release request is available.</p></div>
        {resource.state.status === 'loaded' ? <DefinitionList items={[`Results released: ${resource.state.data.resultsReleased ? 'Yes' : 'No'}`, `Standings enabled: ${resource.state.data.standingsEnabled ? 'Yes' : 'No'}`, `Standings released: ${resource.state.data.standingsReleased ? 'Yes' : 'No'}`]} /> : null}
        <div className="teacher-action-row"><Button disabled title="Tests are not published; backend publication returns EXECUTION_UNAVAILABLE" type="button">Release results — unavailable</Button><Button disabled type="button" variant="secondary">Standings release — endpoint unavailable</Button></div>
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
