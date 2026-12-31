import { formatDate } from '../../utils/display'
import { actionError, useNotice } from '../../components/common/useNotice'
import Editor from '@monaco-editor/react'
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useSession } from '../../auth/session'
import { PageHeading } from '../../components/common/PageHeading'
import { FormField } from '../../components/forms/FormField'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { loadTeacherEligibleTests, parseTeacherTestConfiguration } from '../../api/teacherContracts'
import { parseTeacherProblemDetail, type TeacherProblemDetail } from '../../api/teacherContracts'
import { useRemoteLoader, useRemoteResource } from '../../api/useRemoteResource'
import { ApiError, apiDelete, apiPatch, apiPost, apiPostForm } from '../../api/client'
import { loadTeacherAnalytics, loadTeacherProblemTitles, loadTeacherStandings, parseTeacherCasePage } from '../../api/teacherReview'
import { buildProblemPayload, formatTeacherVerificationStatus, loadTeacherReferenceVerification, parseTeacherSettings, assignTeacherStudents, decideTeacherAiInput, getTeacherAiInputs, loadTeacherProblemCoverage, publishTeacherProblem, publishTeacherTest, releaseTeacherTestResults, requestTeacherAiInputs, saveTeacherReference, verifyTeacherReference, type TeacherAiInputDecision, type TeacherAiInputJob, type TeacherReferenceVerification } from '../../api/teacherAuthoring'
import { buildProblemCaseEditPayload, isStaleProblemCaseError, parseCaseWeight, parseProblemCaseMutationVersion, updateCaseDraftField, updateCaseVisibility, type LocalCaseDraft } from './problemCasesModel'
import { allTeacherAiInputsRejected, allTeacherAiInputsReviewed, applyTeacherAiInputDecision } from './teacherAiInputsModel'
import { getPublishedProblemHandoffStorage, writePublishedProblemHandoff } from './publishedProblemHandoff'
import { selectedEligibleTeacherTestId } from './testPageModel'
import { analyticsVerdictTotal, formatAnalyticsPercent, weightedAnalyticsAcceptance, weightedAnalyticsAverage } from './teacherAnalyticsModel'
import { publicationRequirements } from './problemPublicationModel'

import { emptyProblemDetailsDraft } from './problemDetailsDraft'
import { problemComparisons, type ProblemEvaluationDraft } from './problemConfiguration'

const languageOptions = ['Python', 'C++', 'JavaScript'] as const

const emptyStandings = { enabled: false, releasedAt: null, items: [], nextCursor: null } as const
async function loadStandingsSelection(key: string, signal: AbortSignal) {
  const [selected, selectedCursor = ''] = key.split('|')
  return selected ? loadTeacherStandings(selected, selectedCursor, signal) : emptyStandings
}
async function loadAnalyticsSelection(key: string, signal: AbortSignal) {
  const [selected, selectedProblem = ''] = key.split('|')
  return selected ? loadTeacherAnalytics(selected, selectedProblem, signal) : []
}
async function loadAnalyticsTitles(key: string, signal: AbortSignal) {
  return key ? loadTeacherProblemTitles(key.split('|').filter(Boolean), signal) : {} as Record<string, string>
}
async function loadEligibleTestsSelection(_key: string, signal: AbortSignal) {
  return loadTeacherEligibleTests(signal)
}

export function EditProblemPage() {
  const { problemId } = useParams<{ problemId: string }>()
  const resource = useRemoteResource(`/problems/${encodeURIComponent(problemId ?? '')}`, parseTeacherProblemDetail)
  return (
    <div className="page-stack teacher-authoring-page"><PageHeading actions={<>
      <Link className="ui-button ui-button--secondary" to={`/teacher/problems/${problemId}/cases`}>Manage Test Cases</Link>
      <Link className="ui-button ui-button--secondary" to={`/teacher/problems/${problemId}/reference`}>Reference &amp; Verification</Link>
    </>} description="Update the statement, constraints and evaluation settings." eyebrow="Teacher authoring" title="Edit problem" />
      {resource.state.status === 'loading' ? <p aria-live="polite" className="teacher-integration-notice">Loading your problem…</p> : null}
      {resource.state.status === 'error' || resource.state.status === 'unavailable' ? <p className="admin-error-notice" role="alert">{resource.state.message}</p> : null}
      {resource.state.status === 'loaded' ? <ProblemEditForm key={`${resource.state.data.id}-${resource.state.data.version}`} problem={resource.state.data} /> : null}
    </div>
  )
}

function ProblemEditForm({ problem }: { problem: TeacherProblemDetail }) {
  const notify = useNotice()
  const [version, setVersion] = useState(problem.version)
  const settings = useRemoteResource('/teacher/settings', parseTeacherSettings)
  const saveLock = useRef(false)
  const [starters, setStarters] = useState({ Python: problem.starters.python ?? '', 'C++': problem.starters.cpp ?? '', JavaScript: problem.starters.javascript ?? '' })
  const [evaluation, setEvaluation] = useState<ProblemEvaluationDraft>({ timeMs: String(problem.timeMs), memoryMiB: String(problem.memoryMiB), marks: String(problem.marks), markingNotes: problem.markingNotes, comparison: problem.comparison.mode, absTol: problem.comparison.absTol === undefined ? '' : String(problem.comparison.absTol), relTol: problem.comparison.relTol === undefined ? '' : String(problem.comparison.relTol), countPublic: problem.countPublic ? 'yes' : 'no', stopOnFailure: problem.stopOnFailure ? 'yes' : 'no', executionPercent: String(problem.executionPercent), aiPercent: String(problem.aiPercent) })
  function updateEvaluation(key: keyof ProblemEvaluationDraft, value: string) { setEvaluation((current) => ({ ...current, [key]: value })) }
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
    event.preventDefault()
    if (saveLock.current || settings.state.status !== 'loaded' || problem.status === 'archived') return
    setError(''); setNotice('')
    const numeric = [Number(timeMs), Number(memoryMiB), Number(marks)]
    if (!numeric.every((value) => Number.isFinite(value) && value > 0) || !Number.isInteger(numeric[0]) || !Number.isInteger(numeric[1])) { setError('Enter positive time and memory limits and a positive marks value.'); setBusy(false); return }
    const built = buildProblemPayload({ ...emptyProblemDetailsDraft, title, difficulty: difficulty as typeof emptyProblemDetailsDraft.difficulty, tags: tags.split(',').map((tag) => tag.trim()).filter(Boolean), statementMarkdown: statement, inputFormat, outputFormat, constraints }, { ...evaluation, timeMs, memoryMiB, marks }, starters, settings.state.data)
    if ('error' in built) { setError(built.error ?? 'Check the problem configuration.'); return }
    saveLock.current = true; setBusy(true)
    try {
      const result = await apiPatch<{ version: number }>('/problems/' + encodeURIComponent(problem.id), { version, ...built.value })
      if (typeof result.version !== 'number') throw new Error('The service returned an unsupported problem version.')
      setVersion(result.version)
      setNotice(`Saved version ${result.version} as the current problem draft.`)
      notify('success', 'Problem draft saved.')
    } catch (reason) { notify('error', actionError); setError(reason instanceof ApiError ? reason.message : reason instanceof Error ? reason.message : 'The problem update failed.') }
    finally { saveLock.current = false; setBusy(false) }
  }
  return <Card className="teacher-authoring-card"><div className="teacher-integration-notice" role="status">Current status: {version === problem.version ? problem.status : 'draft'}, version {version}. Saving creates a new draft version; this does not verify or publish the problem.</div><form onSubmit={(event) => void save(event)}>
    <FormField id="edit-problem-title" label="Problem title"><input id="edit-problem-title" onChange={(event) => setTitle(event.currentTarget.value)} required value={title} /></FormField>
    <FormField id="edit-problem-difficulty" label="Difficulty"><input id="edit-problem-difficulty" onChange={(event) => setDifficulty(event.currentTarget.value)} value={difficulty} /></FormField>
    <FormField id="edit-problem-tags" label="Tags" hint="Separate tags with commas."><input id="edit-problem-tags" onChange={(event) => setTags(event.currentTarget.value)} value={tags} /></FormField>
    <FormField id="edit-problem-statement" label="Problem statement (Markdown)"><textarea id="edit-problem-statement" onChange={(event) => setStatement(event.currentTarget.value)} rows={12} value={statement} /></FormField>
    <div className="problem-details-grid__pair"><FormField id="edit-problem-input" label="Input format"><textarea id="edit-problem-input" onChange={(event) => setInputFormat(event.currentTarget.value)} rows={5} value={inputFormat} /></FormField><FormField id="edit-problem-output" label="Output format"><textarea id="edit-problem-output" onChange={(event) => setOutputFormat(event.currentTarget.value)} rows={5} value={outputFormat} /></FormField></div>
    <FormField id="edit-problem-constraints" label="Constraints"><textarea id="edit-problem-constraints" onChange={(event) => setConstraints(event.currentTarget.value)} rows={5} value={constraints} /></FormField>
    <div className="problem-details-grid__pair"><FormField id="edit-problem-time" label="Time limit (ms)"><input id="edit-problem-time" min="1" onChange={(event) => setTimeMs(event.currentTarget.value)} type="number" value={timeMs} /></FormField><FormField id="edit-problem-memory" label="Memory limit (MiB)"><input id="edit-problem-memory" min="1" onChange={(event) => setMemoryMiB(event.currentTarget.value)} type="number" value={memoryMiB} /></FormField><FormField id="edit-problem-marks" label="Marks"><input id="edit-problem-marks" min="0" onChange={(event) => setMarks(event.currentTarget.value)} step="any" type="number" value={marks} /></FormField></div>
    {settings.state.status === 'loading' ? <p role="status">Loading platform limits…</p> : settings.state.status !== 'loaded' ? <p role="alert">{settings.state.message}<Button onClick={settings.refresh} type="button">Retry settings</Button></p> : <p role="status">Platform maximums: {settings.state.data.maxTimeMs} ms / {settings.state.data.maxMemoryMiB} MiB. {settings.state.data.aiEnabled ? 'AI scoring is enabled.' : 'AI scoring is disabled; execution will be 100% and AI 0%.'}</p>}
    <FormField id="edit-comparison" label="Output comparison"><select id="edit-comparison" value={evaluation.comparison} onChange={(event) => updateEvaluation('comparison', event.currentTarget.value)}>{problemComparisons.map((mode) => <option key={mode}>{mode}</option>)}</select></FormField>
    {evaluation.comparison === 'float' ? <div className="problem-details-grid__pair">{(['absTol', 'relTol'] as const).map((key) => <FormField key={key} id={`edit-${key}`} label={key === 'absTol' ? 'Absolute tolerance' : 'Relative tolerance'}><input id={`edit-${key}`} type="number" min="0" max="1" step="any" value={evaluation[key] ?? ''} onChange={(event) => updateEvaluation(key, event.currentTarget.value)} /></FormField>)}</div> : null}
    <FormField id="edit-marking-notes" label="Private marking notes"><textarea id="edit-marking-notes" rows={4} value={evaluation.markingNotes} onChange={(event) => updateEvaluation('markingNotes', event.currentTarget.value)} /></FormField>
    {(['countPublic', 'stopOnFailure'] as const).map((key) => <label className="test-choice" key={key}><input type="checkbox" checked={evaluation[key] === 'yes'} onChange={(event) => updateEvaluation(key, event.currentTarget.checked ? 'yes' : 'no')} />{key === 'countPublic' ? 'Count public cases in execution scoring' : 'Stop on first failure'}</label>)}
    {settings.state.status === 'loaded' && settings.state.data.aiEnabled ? <div className="problem-details-grid__pair">{(['executionPercent', 'aiPercent'] as const).map((key) => <FormField key={key} id={`edit-${key}`} label={key === 'executionPercent' ? 'Execution weight (%)' : 'AI weight (%)'}><input id={`edit-${key}`} type="number" min="0" max="100" step="any" value={evaluation[key]} onChange={(event) => updateEvaluation(key, event.currentTarget.value)} /></FormField>)}</div> : null}
    {settings.state.status === 'loaded' ? languageOptions.filter((language) => settings.state.status === 'loaded' && settings.state.data.enabledLanguages.includes(language === 'C++' ? 'cpp' : language === 'Python' ? 'python' : 'javascript')).map((language) => <FormField key={language} id={`edit-starter-${language}`} label={`${language} starter code`}><textarea id={`edit-starter-${language}`} rows={8} value={starters[language]} onChange={(event) => { const value = event.currentTarget.value; setStarters((current) => ({ ...current, [language]: value })) }} /></FormField>) : null}
    {error ? <p className="admin-error-notice" role="alert">{error}</p> : null}{notice ? <p className="admin-success-notice" role="status">{notice}</p> : null}<Button disabled={busy || settings.state.status !== 'loaded' || problem.status === 'archived'} type="submit">{busy ? 'Saving…' : 'Save new draft version'}</Button>
  </form></Card>
}

const emptyCaseDraft: LocalCaseDraft = { visibility: '', input: '', expected: '', weight: '' }


export function ProblemCasesPage() {
  const notify = useNotice()
  const { problemId } = useParams<{ problemId: string }>()
  const [caseCursor, setCaseCursor] = useState('')
  const casesResource = useRemoteResource(`/problems/${encodeURIComponent(problemId ?? '')}/cases?limit=100${caseCursor ? `&cursor=${encodeURIComponent(caseCursor)}` : ''}`, parseTeacherCasePage)
  const [draft, setDraft] = useState<LocalCaseDraft>({ ...emptyCaseDraft })
  const [edge, setEdge] = useState(false)
  const [maxSize, setMaxSize] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [messageKind, setMessageKind] = useState<'success' | 'error' | 'status'>('status')
  const [importFile, setImportFile] = useState<File | null>(null)
  const [editingCaseId, setEditingCaseId] = useState<string | null>(null)
  const [editDraft, setEditDraft] = useState({ input: '', expected: '', weight: '' })
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const mutationInFlight = useRef(false)

  function showMessage(text: string, kind: 'success' | 'error' | 'status') {
    setMessage(text)
    setMessageKind(kind)
  }

  function reportMutationError(error: unknown, fallback: string) {
    if (isStaleProblemCaseError(error)) {
      showMessage('The problem changed since these cases were loaded. The latest version is refreshing; review it before retrying.', 'error')
      setCaseCursor(''); casesResource.refresh()
      return
    }
    showMessage(error instanceof ApiError ? error.message : fallback, 'error')
  }

  async function runCaseMutation(action: () => Promise<void>) {
    if (mutationInFlight.current) return
    mutationInFlight.current = true
    setBusy(true)
    showMessage('', 'status')
    try { await action(); notify('success', 'Cases updated.') }
    catch (error) { notify('error', actionError); reportMutationError(error, 'The case operation could not be completed.') }
    finally { mutationInFlight.current = false; setBusy(false) }
  }

  async function addCase() {
    if (!problemId || casesResource.state.status !== 'loaded' || !draft.visibility || !draft.weight.trim()) return
    const currentVersion = casesResource.state.data.version
    const weight = parseCaseWeight(draft.weight)
    if (weight === null) { showMessage('Enter a finite, nonnegative case weight.', 'error'); return }
    await runCaseMutation(async () => {
      await apiPost(`/problems/${encodeURIComponent(problemId)}/cases`, { version: currentVersion, visibility: draft.visibility, input: draft.input, expected: draft.expected, weight, edge: draft.visibility === 'hidden' && edge, maxSize: draft.visibility === 'hidden' && maxSize })
      setDraft({ ...emptyCaseDraft }); setEdge(false); setMaxSize(false)
      showMessage('Case added to a new draft version.', 'success')
      setCaseCursor(''); casesResource.refresh()
    })
  }

  async function importCases() {
    if (!problemId || !importFile || casesResource.state.status !== 'loaded') return
    const currentVersion = casesResource.state.data.version
    if (importFile.size > 1_048_576) { showMessage('The selected case file exceeds the upload limit of 1 MiB.', 'error'); return }
    await runCaseMutation(async () => {
      const form = new FormData()
      form.append('file', importFile)
      const response = await apiPostForm<{ ids: string[]; version: number }>(`/problems/${encodeURIComponent(problemId)}/cases/import`, form, undefined, currentVersion)
      setImportFile(null)
      showMessage(`Imported ${response.ids.length} cases and created problem version ${response.version}.`, 'success')
      setCaseCursor(''); casesResource.refresh()
    })
  }

  async function saveCase(caseId: string) {
    if (!problemId || casesResource.state.status !== 'loaded') return
    const currentVersion = casesResource.state.data.version
    const payload = buildProblemCaseEditPayload(currentVersion, editDraft.input, editDraft.expected, editDraft.weight)
    if (!payload) { showMessage('Enter a finite, nonnegative case weight.', 'error'); return }
    await runCaseMutation(async () => {
      const result = await apiPatch<unknown>(`/problems/${encodeURIComponent(problemId)}/cases/${encodeURIComponent(caseId)}`, payload)
      const version = parseProblemCaseMutationVersion(result, currentVersion)
      setEditingCaseId(null)
      showMessage(`Case updated in problem draft version ${version}.`, 'success')
      setCaseCursor(''); casesResource.refresh()
    })
  }

  async function deleteCase(caseId: string) {
    if (!problemId || casesResource.state.status !== 'loaded') return
    const currentVersion = casesResource.state.data.version
    await runCaseMutation(async () => {
      await apiDelete(`/problems/${encodeURIComponent(problemId)}/cases/${encodeURIComponent(caseId)}`, undefined, currentVersion)
      setConfirmDeleteId(null)
      showMessage('Case deleted. The problem draft version has advanced.', 'success')
      setCaseCursor(''); casesResource.refresh()
    })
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
        {message ? <p className={messageKind === 'error' ? 'admin-error-notice' : messageKind === 'success' ? 'admin-success-notice' : 'form-field__message'} role={messageKind === 'error' ? 'alert' : 'status'}>{message}</p> : null}
        {casesResource.state.status === 'loading' ? <p aria-live="polite" className="teacher-integration-notice">Loading staff-authorized cases…</p> : null}
        {casesResource.state.status === 'error' || casesResource.state.status === 'unavailable' ? <p className="admin-error-notice" role="alert">{casesResource.state.message}</p> : null}
        {casesResource.state.status === 'loaded' ? casesResource.state.data.items.length ? <section aria-label="Problem cases" className="temporary-case-list"><h3>Cases · version {casesResource.state.data.version}</h3>{casesResource.state.data.items.map((item) => <article className="temporary-case" key={item.id}>
          <div><strong>{item.id}</strong><span>Visibility: {item.visibility}{item.edge ? ' · edge' : ''}{item.maxSize ? ' · maximum-size' : ''}</span></div>
          {editingCaseId === item.id ? <>
            <FormField id={`case-edit-input-${item.id}`} label="Input"><textarea id={`case-edit-input-${item.id}`} onChange={(event) => { const value = event.currentTarget.value; setEditDraft((current) => ({ ...current, input: value })) }} rows={4} value={editDraft.input} /></FormField>
            <FormField id={`case-edit-expected-${item.id}`} label="Expected output"><textarea id={`case-edit-expected-${item.id}`} onChange={(event) => { const value = event.currentTarget.value; setEditDraft((current) => ({ ...current, expected: value })) }} rows={4} value={editDraft.expected} /></FormField>
            <FormField id={`case-edit-weight-${item.id}`} label="Case weight"><input id={`case-edit-weight-${item.id}`} min="0" onChange={(event) => { const value = event.currentTarget.value; setEditDraft((current) => ({ ...current, weight: value })) }} step="any" type="number" value={editDraft.weight} /></FormField>
            <div className="teacher-action-row"><Button disabled={busy} onClick={() => void saveCase(item.id)} type="button">{busy ? 'Saving…' : 'Save case'}</Button><Button disabled={busy} onClick={() => setEditingCaseId(null)} type="button" variant="secondary">Cancel</Button></div>
          </> : <><pre><b>Input</b>{'\n'}{item.input}{'\n\n'}<b>Expected output</b>{'\n'}{item.expected}</pre><p>Weight: {item.weight}</p>
            <div className="teacher-action-row"><Button disabled={busy} onClick={() => { setEditDraft({ input: item.input, expected: item.expected, weight: String(item.weight) }); setEditingCaseId(item.id); setConfirmDeleteId(null) }} type="button" variant="secondary">Edit</Button><Button disabled={busy} onClick={() => { setConfirmDeleteId(item.id); setEditingCaseId(null) }} type="button" variant="secondary">Delete</Button></div>
            {confirmDeleteId === item.id ? <div aria-label={`Confirm deletion of case ${item.id}`} className="teacher-action-row" role="group"><span>Delete this case?</span><Button disabled={busy} onClick={() => void deleteCase(item.id)} type="button" variant="secondary">{busy ? 'Deleting…' : 'Confirm delete'}</Button><Button disabled={busy} onClick={() => setConfirmDeleteId(null)} type="button" variant="secondary">Cancel</Button></div> : null}
          </>}
        </article>)}</section> : <div className="problem-bank-empty" role="status"><h3>No cases returned</h3><p>The service returned no case records for this problem.</p></div> : null}
      </Card>
      <div className="teacher-action-row">{caseCursor ? <Button disabled={busy} type="button" variant="secondary" onClick={() => { setCaseCursor(''); setEditingCaseId(null); setConfirmDeleteId(null) }}>First case page</Button> : null}{casesResource.state.status === 'loaded' && casesResource.state.data.nextCursor ? <Button disabled={busy} type="button" variant="secondary" onClick={() => { if (casesResource.state.status === 'loaded') setCaseCursor(casesResource.state.data.nextCursor ?? ''); setEditingCaseId(null); setConfirmDeleteId(null) }}>Next case page</Button> : null}</div>
      <Card className="teacher-authoring-card">
        <div className="teacher-authoring-heading"><h2>Bulk case import</h2><p>Upload cases as JSON, CSV or ZIP. Maximum file size is 1 MiB.</p></div>
        <FormField id="case-import-file" label="Choose a case file">
          <input accept=".zip,.json,.csv,application/json,text/csv,application/zip" id="case-import-file" onChange={(event) => setImportFile(event.currentTarget.files?.[0] ?? null)} type="file" />
        </FormField>
        {importFile ? <p className="form-field__message">Selected locally: {importFile.name} ({importFile.size} bytes). Use a JSON array, CSV rows, or a ZIP containing one `cases.json` or `cases.csv` file.</p> : null}
        <Button disabled={busy || !importFile || casesResource.state.status !== 'loaded'} onClick={() => void importCases()} type="button" variant="secondary">{busy ? 'Importing…' : 'Import cases'}</Button>
      </Card>
    </div>
  )
}

export function ProblemReferencePage() {
  const notify = useNotice()
  const { problemId } = useParams<{ problemId: string }>()
  const navigate = useNavigate()
  const { state: sessionState } = useSession()
  const accountId = sessionState.status === 'authenticated' && sessionState.user.role === 'Teacher' ? sessionState.user.id : ''
  const problem = useRemoteResource(`/problems/${encodeURIComponent(problemId ?? '')}`, parseTeacherProblemDetail)
  const problemData = problem.state.status === 'loaded' ? problem.state.data : null
  const [savedReference, setSavedReference] = useState<{ id: string; version: number; language: string; source: string } | null>(null)
  const [languageEdit, setLanguageEdit] = useState<string | null>(null)
  const [sourceEdit, setSourceEdit] = useState<string | null>(null)
  const version = problemData?.version ?? savedReference?.version ?? 0
  const referenceId = savedReference?.id ?? problemData?.reference?.id ?? ''
  const savedLanguage = problemData?.reference?.language
  const language = languageEdit ?? (savedLanguage === 'cpp' ? 'C++' : savedLanguage === 'python' ? 'Python' : savedLanguage === 'javascript' ? 'JavaScript' : '')
  const source = sourceEdit ?? problemData?.reference?.source ?? ''
  const [coverageState, setCoverageState] = useState<{ problemId: string; status: 'loading' | 'loaded' | 'error'; data?: { version: number; publicCount: number; hiddenCount: number; hasEdge: boolean; hasMaxSize: boolean; hasHiddenScoringCase: boolean; hasPublicScoringCase: boolean; complete: boolean }; message?: string }>({ problemId: '', status: 'loading' })
  const [coverageConfirmed, setCoverageConfirmed] = useState(false)
  const [verification, setVerification] = useState<TeacherReferenceVerification | null>(null)
  const [publishedVersionId, setPublishedVersionId] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [retryCoverage, setRetryCoverage] = useState(0)
  const [suggestionJob, setSuggestionJob] = useState<(TeacherAiInputJob & { problemId: string; jobId: string }) | null>(null)
  const [suggestionErrorState, setSuggestionErrorState] = useState<{ problemId: string; version: number; message: string } | null>(null)
  const [suggestionNoticeState, setSuggestionNoticeState] = useState<{ problemId: string; version: number; message: string } | null>(null)
  const [suggestionReviewingId, setSuggestionReviewingId] = useState<string | null>(null)
  const [suggestionReviewingChoice, setSuggestionReviewingChoice] = useState<TeacherAiInputDecision | null>(null)
  const [suggestionRequesting, setSuggestionRequesting] = useState(false)
  const [suggestionPollRetry, setSuggestionPollRetry] = useState(0)
  const publishedProblemHandoff = problemData?.status === 'published' && publishedVersionId
    ? [{ id: publishedVersionId, title: problemData.title }]
    : null
  const suggestionRequestInFlight = useRef(false)
  const suggestionReviewInFlight = useRef(false)

  useEffect(() => {
    if (!problemId) return
    const controller = new AbortController()
    loadTeacherProblemCoverage(problemId, controller.signal).then((data) => setCoverageState({ problemId, status: 'loaded', data })).catch((error: unknown) => {
      if (error instanceof DOMException && error.name === 'AbortError') return
      setCoverageState({ problemId, status: 'error', message: error instanceof Error ? error.message : 'Case coverage could not be loaded.' })
    })
    return () => controller.abort()
  }, [problemId, retryCoverage])

  useEffect(() => {
    if (!problemId || !referenceId || !version || problem.state.status !== 'loaded') return
    let active = true
    let timer = 0
    let controller: AbortController | null = null
    const startedAt = Date.now()
    const poll = async () => {
      controller = new AbortController()
      try {
        const result = await loadTeacherReferenceVerification(problemId, referenceId, version, controller.signal)
        if (!active) return
        setVerification(result)
        const terminal = result.state === 'notRequested' || result.state === 'succeeded' || result.state === 'exhausted'
        if (!terminal && Date.now() - startedAt < 120_000) timer = window.setTimeout(() => { void poll() }, 1200)
        else if (!terminal) setMessage('Verification status polling timed out. You can retry status without requesting another job.')
      } catch (error) {
        if (!active || error instanceof DOMException && error.name === 'AbortError') return
        setMessage(error instanceof ApiError ? error.message : 'Verification status could not be loaded.')
      }
    }
    void poll()
    return () => { active = false; window.clearTimeout(timer); controller?.abort() }
  }, [problemId, referenceId, version, problem.state.status])

  const coverage = coverageState.problemId === problemId && coverageState.status === 'loaded' ? coverageState.data : null
  const coverageLoading = !coverage && coverageState.status !== 'error'
  const coverageError = coverageState.problemId === problemId && coverageState.status === 'error' ? coverageState.message ?? '' : ''
  const verificationState = verification?.state
  const verificationIsCurrent = verification?.version === version && verification.referenceId === referenceId
  const referenceIsCurrent = Boolean(problemData && problemData.version === version && referenceId && (savedReference?.version === version || problemData.reference?.id === referenceId))
  const canPublish = problemData?.status === 'draft' && verificationIsCurrent && verificationState === 'succeeded' && verification?.verdict === 'Accepted' && coverage?.complete === true && coverage.version === version && coverage.publicCount >= 2 && coverage.hiddenCount >= 8 && coverage.hasEdge && coverage.hasMaxSize && (coverage.hasHiddenScoringCase || problemData.countPublic && coverage.hasPublicScoringCase) && coverageConfirmed
  const publicationBlockers = publicationRequirements({ status: problemData?.status ?? 'draft', referenceCurrent: referenceIsCurrent, verificationCurrent: verificationIsCurrent, accepted: verificationState === 'succeeded' && verification?.verdict === 'Accepted', coverage: coverage ?? null, coverageConfirmed, countPublic: problemData?.countPublic === true })
  const canRequestSuggestions = problemData?.status === 'draft' && referenceIsCurrent && verificationIsCurrent && verificationState === 'succeeded' && verification?.verdict === 'Accepted' && !busy
  const activeSuggestionJob = suggestionJob?.problemId === problemId && suggestionJob?.version === version ? suggestionJob : null
  const reviewedSuggestions = activeSuggestionJob?.inputs.some((proposal) => proposal.decision !== null) ?? false

  const suggestionError = suggestionErrorState?.problemId === problemId && suggestionErrorState?.version === version ? suggestionErrorState.message : ''
  const suggestionNotice = suggestionNoticeState?.problemId === problemId && suggestionNoticeState?.version === version ? suggestionNoticeState.message : ''
  const showSuggestionError = useCallback((message: string) => { setSuggestionErrorState(problemId ? { problemId, version, message } : null) }, [problemId, version])
  const clearSuggestionError = useCallback(() => { setSuggestionErrorState(null) }, [])
  const showSuggestionNotice = useCallback((message: string) => { setSuggestionNoticeState(problemId ? { problemId, version, message } : null) }, [problemId, version])
  const clearSuggestionNotice = useCallback(() => { setSuggestionNoticeState(null) }, [])

  const refreshProblem = problem.refresh
  const refreshProblemAndCoverage = useCallback((note = 'Refreshing problem details and case coverage. The service response will determine whether a new version exists.') => {
    refreshProblem()
    setRetryCoverage((current) => current + 1)
    showSuggestionNotice(note)
  }, [refreshProblem, showSuggestionNotice])

  const suggestionErrorMessage = useCallback((error: unknown, fallback: string) => {
    if (!(error instanceof ApiError)) return fallback
    if (error.code === 'AI_DISABLED') return 'AI suggestions are disabled by the current service settings.'
    if (error.code === 'AI_UNAVAILABLE') return 'The suggestion service is unavailable. No successful suggestion result is being claimed.'
    if (error.code === 'VERIFICATION_REQUIRED') return 'Save and verify an accepted reference for the current draft version before requesting suggestions.'
    if (error.code === 'STALE') {
      refreshProblemAndCoverage('The problem version changed. Problem details and coverage are refreshing; review the latest version before retrying.')
      return 'This suggestion operation used a stale problem version.'
    }
    return error.message || fallback
  }, [refreshProblemAndCoverage])

  async function saveReference() {
    if (!problemId || !version || !language || !source.trim() || busy) { setMessage('Select a language and enter reference source before saving.'); return }
    setBusy(true); setMessage('')
    try {
      const saved = await saveTeacherReference(problemId, { version, language: language === 'C++' ? 'cpp' : language.toLowerCase(), source })
      setSavedReference({ id: saved.id, version: saved.version, language, source }); setLanguageEdit(language); setSourceEdit(source); setVerification(null)
      setMessage(`The service saved reference version ${saved.version}; verification state: ${saved.verification}.`)
      notify('success', 'Reference saved.')
      problem.refresh(); setRetryCoverage((current) => current + 1)
    } catch (error) { notify('error', actionError); setMessage(error instanceof ApiError ? error.message : 'The reference could not be saved by the service.') }
    finally { setBusy(false) }
  }

  async function verifyReference() {
    if (!problemId || !referenceId || !version || busy) return
    setBusy(true); setMessage('')
    try {
      const state = await verifyTeacherReference(problemId, { version, referenceId })
      notify('info', 'Verification request received.')
      setVerification({ ...state, version, referenceId })
      setMessage(formatTeacherVerificationStatus(state.state, state.verdict))
      problem.refresh()
      setRetryCoverage((current) => current + 1)
    } catch (error) { notify('error', actionError); setMessage(error instanceof ApiError ? error.message : 'The reference could not be verified by the service.') }
    finally { setBusy(false) }
  }

  async function requestSuggestions() {
    if (!problemId || !canRequestSuggestions || suggestionRequestInFlight.current) return
    suggestionRequestInFlight.current = true
    setBusy(true)
    setSuggestionRequesting(true)
    clearSuggestionError()
    clearSuggestionNotice()
    try {
      const result = await requestTeacherAiInputs(problemId, version)
      notify('info', 'Suggestions requested.')
      setSuggestionJob({ problemId, jobId: result.id, version, state: 'pending', mock: false, inputs: [] })
      showSuggestionNotice('The suggestion job was accepted. Waiting for the service to return proposals.')
    } catch (error) { notify('error', actionError);
      showSuggestionError(suggestionErrorMessage(error, 'The suggestion request could not be completed.'))
    } finally {
      suggestionRequestInFlight.current = false
      setSuggestionRequesting(false)
      setBusy(false)
    }
  }

  async function reviewSuggestion(proposalId: string, choice: TeacherAiInputDecision) {
    if (!problemId || !activeSuggestionJob || activeSuggestionJob.state !== 'proposed' || busy || suggestionReviewInFlight.current) return
    const proposal = activeSuggestionJob.inputs.find((item) => item.id === proposalId)
    if (!proposal || proposal.decision !== null) return
    suggestionReviewInFlight.current = true
    setSuggestionReviewingId(proposalId)
    setSuggestionReviewingChoice(choice)
    setBusy(true)
    clearSuggestionError()
    clearSuggestionNotice()
    try {
      const result = await decideTeacherAiInput(problemId, proposalId, choice)
      notify('success', 'Decision recorded.')
      const inputs = applyTeacherAiInputDecision(activeSuggestionJob.inputs, proposalId, result.decision)
      setSuggestionJob((current) => current?.jobId === activeSuggestionJob.jobId ? { ...current, inputs } : current)
      showSuggestionNotice(result.referenceRequired
        ? `Decision recorded as ${result.decision}. The service indicates reference execution is required; generated cases and a new version are not confirmed.`
        : `Decision recorded as ${result.decision}. The API does not report whether background processing is complete.`)
    } catch (error) { notify('error', actionError);
      showSuggestionError(suggestionErrorMessage(error, 'The suggestion decision could not be recorded.'))
    } finally {
      suggestionReviewInFlight.current = false
      setSuggestionReviewingId(null)
      setSuggestionReviewingChoice(null)
      setBusy(false)
    }
  }

  useEffect(() => {
    const job = activeSuggestionJob
    if (!problemId || !job || job.state !== 'pending') return
    let active = true
    let timer = 0
    let controller: AbortController | null = null
    const schedulePoll = () => { timer = window.setTimeout(() => { void pollStatus() }, 1200) }
    const pollStatus = async () => {
      controller = new AbortController()
      try {
        const result = await getTeacherAiInputs(problemId, job.jobId, controller.signal)
        if (!active) return
        if (result.version !== job.version) {
          refreshProblemAndCoverage('The suggestion job returned a different version. Problem details and coverage are refreshing; review them before continuing.')
          showSuggestionError('The suggestion job version does not match the current problem version.')
          return
        }
        setSuggestionJob((current) => current?.jobId === job.jobId ? { ...current, ...result } : current)
        if (result.state === 'pending') schedulePoll()
      } catch (error) {
        if (!active || error instanceof DOMException && error.name === 'AbortError') return
        showSuggestionError(suggestionErrorMessage(error, 'Suggestion status could not be loaded.'))
      }
    }
    schedulePoll()
    return () => { active = false; window.clearTimeout(timer); controller?.abort() }
  }, [problemId, activeSuggestionJob, showSuggestionError, suggestionErrorMessage, refreshProblemAndCoverage, suggestionPollRetry])

  async function publishProblem() {
    if (!problemId || !canPublish || busy) return
    setBusy(true); setMessage('')
    try {
      const published = await publishTeacherProblem(problemId, { version, coverageConfirmed: true })
      setPublishedVersionId(published.versionId)
      setMessage(`Published version ${published.version}.`)
      notify('success', 'Problem published.')
      problem.refresh()
    } catch (error) { notify('error', actionError); setMessage(error instanceof ApiError ? error.message : 'The service did not publish this problem.') }
    finally { setBusy(false) }
  }

  return (
    <div className="page-stack teacher-authoring-page">
      <PageHeading actions={<Link className="ui-button ui-button--secondary" to={`/teacher/problems/${problemId}/cases`}>Manage test cases</Link>} description="Save a reference, verify it against the problem cases, and request publication only after the service reports acceptance." eyebrow="Teacher authoring" title="Reference and verification" />
      {problem.state.status === 'loading' ? <p className="teacher-integration-notice" role="status">Loading the owner-authorized problem draft…</p> : null}
      {problem.state.status === 'error' || problem.state.status === 'unavailable' ? <p className="admin-error-notice" role="alert">{problem.state.message}</p> : null}
      {problem.state.status === 'loaded' ? <div className="teacher-integration-notice" role="status">Problem {problem.state.data.title} · version {version} · status {problem.state.data.status}. The reference source is staff-only and is never sent to Student views.</div> : null}
      <Card className="teacher-authoring-card">
        <FormField id="reference-language" label="Language">
          <select id="reference-language" onChange={(event) => setLanguageEdit(event.currentTarget.value)} value={language}>
            <option value="">Select language</option>{languageOptions.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
        </FormField>
        <div className="teacher-monaco-frame"><Editor loading={<FormField id="reference-source-fallback" label="Reference source" hint="Plain-text editing remains available while the code editor loads."><textarea id="reference-source-fallback" rows={14} value={source} onChange={(event) => setSourceEdit(event.currentTarget.value)} spellCheck={false} /></FormField>} aria-label="Reference source editor" height="22rem" language={language === 'C++' ? 'cpp' : language.toLowerCase() || 'plaintext'} onChange={(value) => setSourceEdit(value ?? '')} options={{ automaticLayout: true, minimap: { enabled: false }, readOnly: false, scrollBeyondLastLine: false }} value={source} /></div>
        <p className="form-field__message">{source.length} source characters are in page memory. Saving updates the current problem version; verification uses the service's isolated execution path when available.</p>
        <div className="teacher-action-row"><Button disabled={busy || problem.state.status !== 'loaded' || problem.state.data.status !== 'draft'} onClick={() => void saveReference()} type="button">{busy ? 'Working…' : 'Save reference'}</Button><Button disabled={busy || !referenceId || !version} onClick={() => void verifyReference()} type="button" variant="secondary">Verify all cases</Button></div>
        {verification ? <p className="teacher-integration-notice" role="status">Verification {formatTeacherVerificationStatus(verification.state, verification.verdict)}{verification.id ? ` · job ${verification.id}` : ''}</p> : null}
        {coverageLoading ? <p className="teacher-integration-notice" role="status">Checking publication coverage…</p> : null}
        {coverageError ? <p className="admin-error-notice" role="alert">{coverageError} <Button onClick={() => setRetryCoverage((current) => current + 1)} type="button" variant="secondary">Retry coverage</Button></p> : null}
        {coverage ? <p className="form-field__message" role="status">Coverage returned by the case API: {coverage.publicCount} public and {coverage.hiddenCount} hidden cases{coverage.complete ? '' : ' (additional case pages remain)'}; edge and maximum-size markers are checked in the background. Hidden case contents are not rendered here.</p> : null}
        {publicationBlockers.length ? <div className="teacher-integration-notice" role="status"><strong>Publication requirements</strong><ul>{publicationBlockers.map((blocker) => <li key={blocker}>{blocker}</li>)}</ul></div> : null}
        <label className="test-choice"><input checked={coverageConfirmed} onChange={(event) => setCoverageConfirmed(event.currentTarget.checked)} type="checkbox" /><span>I reviewed that the hidden cases cover edge and maximum-size inputs.</span></label>
        <Button disabled={!canPublish || busy} onClick={() => void publishProblem()} type="button">{problem.state.status === 'loaded' && problem.state.data.status === 'published' ? 'Already published' : busy ? 'Publishing…' : 'Publish problem'}</Button>
        {publishedProblemHandoff ? <Link className="text-link" onClick={(event) => {
          const persisted = writePublishedProblemHandoff(getPublishedProblemHandoffStorage(), accountId, publishedProblemHandoff, [publishedVersionId])
          if (!persisted) {
            event.preventDefault()
            navigate('/teacher/tests/new', { state: { originatingAccountId: accountId, publishedProblems: publishedProblemHandoff, handoffPersistenceFailed: true } })
          }
        }} to="/teacher/tests/new" state={{ originatingAccountId: accountId, publishedProblems: publishedProblemHandoff }}>Configure a test using this published version</Link> : null}
        {message ? <p className={message.includes('unavailable') || message.includes('could not') || message.includes('did not') ? 'admin-error-notice' : 'form-field__message'} role="status">{message}</p> : null}
      </Card>
      <Card className="teacher-authoring-card">
        <div className="teacher-authoring-heading"><h2>Suggested case candidates</h2><p>Suggestions may only be accepted after verified reference execution and individual teacher approval.</p></div>
        <p className="teacher-integration-notice">Choosing Public or Hidden records your review; it does not create a case immediately. After every proposal has a decision, CodeVerdict checks accepted inputs against the verified reference and may create a new immutable problem version with generated expected outputs. Reject excludes that proposal. If every proposal is rejected, no cases will be generated. The API does not expose a definitive status for this later processing.</p>
        <div className="teacher-action-row">
          <Button disabled={!canRequestSuggestions || busy} onClick={() => void requestSuggestions()} type="button" variant="secondary">{suggestionRequesting ? 'Requesting suggestions…' : 'Request AI suggestions'}</Button>
          {reviewedSuggestions ? <Button disabled={busy} onClick={() => refreshProblemAndCoverage()} type="button" variant="secondary">Refresh problem and case coverage</Button> : null}
        </div>
        {!canRequestSuggestions ? <p className="form-field__message">Suggestions require a draft problem, a saved reference for the current version, and successful verification with verdict Accepted.</p> : null}
        {suggestionError ? <p className="admin-error-notice" role="alert">{suggestionError}{activeSuggestionJob?.state === 'pending' ? <Button disabled={busy} onClick={() => { clearSuggestionError(); setSuggestionPollRetry((current) => current + 1) }} type="button" variant="secondary">Retry status</Button> : null}</p> : null}
        {suggestionNotice ? <p className="teacher-integration-notice" role="status">{suggestionNotice}</p> : null}
        {activeSuggestionJob?.mock ? <p className="teacher-integration-notice" role="note">These suggestions were produced by the configured mock provider.</p> : null}
        {activeSuggestionJob?.state === 'pending' && activeSuggestionJob.inputs.length === 0 ? <p className="teacher-integration-notice" role="status">Suggestion job {activeSuggestionJob.jobId} is still processing.</p> : null}
        {activeSuggestionJob?.state === 'disabled' ? <p className="admin-error-notice" role="status">The service reports that AI suggestions are disabled.</p> : null}
        {activeSuggestionJob?.state === 'unavailable' ? <p className="admin-error-notice" role="status">The service reports that suggestions are unavailable.</p> : null}
        {activeSuggestionJob?.inputs.length ? <section aria-label="Suggested inputs" className="temporary-case-list">
          <h3>Suggestions · problem version {activeSuggestionJob.version}</h3>
          {activeSuggestionJob.inputs.map((proposal) => <article className="temporary-case" key={proposal.id}>
            <div><strong>Suggestion {proposal.id}</strong><span>Decision: {proposal.decision ?? 'Undecided'}</span></div>
            <pre>{proposal.input}</pre>
            {proposal.decision === null && activeSuggestionJob.state === 'proposed' ? <div aria-label={`Review suggestion ${proposal.id}`} className="teacher-action-row" role="group">
              <Button disabled={busy} onClick={() => void reviewSuggestion(proposal.id, 'public')} type="button" variant="secondary">{suggestionReviewingId === proposal.id && suggestionReviewingChoice === 'public' ? 'Recording…' : 'Public'}</Button>
              <Button disabled={busy} onClick={() => void reviewSuggestion(proposal.id, 'hidden')} type="button" variant="secondary">{suggestionReviewingId === proposal.id && suggestionReviewingChoice === 'hidden' ? 'Recording…' : 'Hidden'}</Button>
              <Button disabled={busy} onClick={() => void reviewSuggestion(proposal.id, 'reject')} type="button" variant="secondary">{suggestionReviewingId === proposal.id && suggestionReviewingChoice === 'reject' ? 'Recording…' : 'Reject'}</Button>
            </div> : proposal.decision === null ? <p className="form-field__message">Review choices become available when the suggestion job finishes.</p> : <p className="form-field__message">This decision is recorded and cannot be changed.</p>}
          </article>)}
          {allTeacherAiInputsRejected(activeSuggestionJob.inputs) ? <p className="teacher-integration-notice" role="status">All suggestions were rejected. No cases will be generated.</p> : null}
          {allTeacherAiInputsReviewed(activeSuggestionJob.inputs) && !allTeacherAiInputsRejected(activeSuggestionJob.inputs) ? <p className="teacher-integration-notice" role="status">All proposals have decisions. Accepted inputs await reference processing. no new problem version or generated outputs are confirmed yet.</p> : null}
        </section> : activeSuggestionJob?.state === 'proposed' ? <div className="problem-bank-empty" role="status"><h3>No suggestions returned</h3><p>The service returned no candidate inputs for this job.</p></div> : null}
      </Card>
    </div>
  )
}

export function TeacherTestOverviewPage() {
  const notify = useNotice()
  const { testId } = useParams<{ testId: string }>()
  const resource = useRemoteResource(`/teacher/tests/${encodeURIComponent(testId ?? '')}`, parseTeacherTestConfiguration)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  async function publishTest() {
    if (!testId || resource.state.status !== 'loaded' || busy) return
    if (!window.confirm('Ask the service to publish this test? The service validates problem versions, dates, access and publication eligibility.')) return
    setBusy(true); setMessage('')
    try {
      const result = await publishTeacherTest(testId, resource.state.data.version)
      setMessage(`Published test version ${result.version}.`)
      notify('success', 'Assessment published.')
      resource.refresh()
    } catch (error) { notify('error', actionError); setMessage(error instanceof ApiError ? error.message : 'The test was not published by the service.') }
    finally { setBusy(false) }
  }
  async function releaseResults() {
    if (!testId || resource.state.status !== 'loaded' || busy || resource.state.data.resultsReleased) return
    if (!window.confirm('Release results for this test? The service checks closing time, grading completion and release eligibility.')) return
    setBusy(true); setMessage('')
    try {
      const result = await releaseTeacherTestResults(testId, resource.state.data.version)
      const message = result.releasedAt ? `Results released at ${formatDate(result.releasedAt)}.` : 'Release unconfirmed. Check the updated status.'
      notify(result.releasedAt ? 'success' : 'warning', message)
      setMessage(message)
      resource.refresh()
    } catch (error) { notify('error', actionError); setMessage(error instanceof ApiError ? error.message : 'The service did not release results.') }
    finally { setBusy(false) }
  }
  async function releaseStandings() {
    if (!testId || resource.state.status !== 'loaded' || busy || resource.state.data.standingsReleased || !resource.state.data.standingsEnabled) return
    if (!window.confirm('Release standings for this test? The service checks closing time, grading completion and release eligibility.')) return
    setBusy(true); setMessage('')
    try {
      const result = await releaseTeacherTestResults(testId, resource.state.data.version, { results: false, standings: true })
      const message = result.standingsReleasedAt ? `Standings released at ${formatDate(result.standingsReleasedAt)}.` : 'Release unconfirmed. Check the updated status.'
      notify(result.standingsReleasedAt ? 'success' : 'warning', message)
      setMessage(message)
      resource.refresh() }
    catch (error) { notify('error', actionError); setMessage(error instanceof ApiError ? error.message : 'The service did not release standings.') }
    finally { setBusy(false) }
  }
  return (
    <div className="page-stack teacher-authoring-page">
      <PageHeading actions={<><Link className="ui-button ui-button--secondary" to={`/teacher/tests/${testId}/edit`}>Edit test</Link><Link className="ui-button ui-button--secondary" to={`/teacher/tests/${testId}/participants`}>Participants</Link><Link className="ui-button ui-button--secondary" to={`/teacher/submissions?testId=${testId}`}>Submissions and results</Link></>} description="Review the schedule, access rules and release options." eyebrow="Teacher workspace" title={resource.state.status === 'loaded' ? resource.state.data.title : 'Test overview'} />
      {resource.state.status === 'loading' ? <div className="teacher-integration-notice" aria-live="polite" role="status">Loading your test configuration…</div> : null}
      {resource.state.status === 'error' || resource.state.status === 'unavailable' ? <div className="admin-error-notice" role="alert">{resource.state.message}</div> : null}
      <Card className="teacher-authoring-card">
        <div className="teacher-authoring-heading"><h2>Test configuration</h2><p>Passwords remain write-only. Share the authorized join code only with intended participants.</p></div>
        {resource.state.status === 'loaded' ? <DefinitionList items={[
          `Version ${resource.state.data.version} · ${resource.state.data.status}`,
          `Window: ${formatDate(resource.state.data.opensAt)} — ${formatDate(resource.state.data.closesAt)}`,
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
        <div className="teacher-authoring-heading"><h2>Results and standings release</h2><p>Publication and release are requested through the authenticated API; server eligibility checks remain authoritative.</p></div>
        {resource.state.status === 'loaded' ? <DefinitionList items={[`Results released: ${resource.state.data.resultsReleased ? 'Yes' : 'No'}`, `Standings enabled: ${resource.state.data.standingsEnabled ? 'Yes' : 'No'}`, `Standings released: ${resource.state.data.standingsReleased ? 'Yes' : 'No'}`]} /> : null}
        {resource.state.status === 'loaded' ? <p className="teacher-integration-notice" role="status">Join code: {resource.state.data.accessCode ?? 'None returned'} · Password required: {resource.state.data.passwordRequired ? 'Yes' : 'No'}. Share access details only through an authorized channel.</p> : null}
        <div className="teacher-action-row"><Button disabled={busy || resource.state.status !== 'loaded' || resource.state.data.status !== 'Draft'} onClick={() => void publishTest()} type="button">{busy ? 'Requesting…' : resource.state.status === 'loaded' && resource.state.data.status !== 'Draft' ? 'Test published' : 'Publish test'}</Button><Button disabled={busy || resource.state.status !== 'loaded' || resource.state.data.resultsReleased} onClick={() => void releaseResults()} type="button" variant="secondary">{resource.state.status === 'loaded' && resource.state.data.resultsReleased ? 'Results released' : 'Release results'}</Button><Button disabled={busy || resource.state.status !== 'loaded' || !resource.state.data.standingsEnabled || resource.state.data.standingsReleased} onClick={() => void releaseStandings()} type="button" variant="secondary">{resource.state.status === 'loaded' && resource.state.data.standingsReleased ? 'Standings released' : 'Release standings'}</Button></div>
        {message ? <p className={message.includes('not') || message.includes('could') ? 'admin-error-notice' : 'form-field__message'} role={message.includes('not') || message.includes('could') ? 'alert' : 'status'}>{message}</p> : null}
      </Card>
    </div>
  )
}

export function TeacherParticipantsPage() {
  const notify = useNotice()
  const { testId } = useParams<{ testId: string }>()
  const resource = useRemoteResource(`/teacher/tests/${encodeURIComponent(testId ?? '')}`, parseTeacherTestConfiguration)
  const [studentIds, setStudentIds] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const assignInFlight = useRef(false)
  async function assign(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!testId || resource.state.status !== 'loaded' || busy || assignInFlight.current) return
    const ids = studentIds.split(/[\s,]+/).map((id) => id.trim()).filter(Boolean)
    if (!ids.length) { setError('Enter at least one Student account ID.'); return }
    assignInFlight.current = true; setBusy(true); setError(''); setMessage('')
    try {
      const result = await assignTeacherStudents(testId, ids)
      setMessage(`The service created ${result.assignmentCount} assignment(s) and queued ${result.queuedMailCount} email intent(s). Delivery may be pending.`)
      notify('info', 'Assignments processed. Check email queue counts below.')
      setStudentIds(''); resource.refresh()
    } catch (reason) { notify('error', actionError); setError(reason instanceof ApiError ? reason.message : 'The service did not create the assignments.') }
    finally { assignInFlight.current = false; setBusy(false) }
  }
  return <div className="page-stack teacher-authoring-page">
    <PageHeading description="Manage student access to this assessment." eyebrow="Teacher workspace" title="Participants" />
    {resource.state.status === 'loading' ? <p className="teacher-integration-notice" role="status">Loading test assignments…</p> : null}
    {resource.state.status === 'error' || resource.state.status === 'unavailable' ? <p className="admin-error-notice" role="alert">{resource.state.message}</p> : null}
    {resource.state.status === 'loaded' ? <>
      <Card className="teacher-authoring-card"><div className="teacher-authoring-heading"><h2>Assigned students</h2><p>Students assigned to this assessment appear below.</p></div>{resource.state.data.assignedStudentIds.length ? <ul className="teacher-workflow-list">{resource.state.data.assignedStudentIds.map((id) => <li key={id}><code>{id}</code></li>)}</ul> : <div className="problem-bank-empty" role="status"><h3>No assigned students returned</h3><p>This test currently has no assignments in the service response.</p></div>}</Card>
      <Card className="teacher-authoring-card"><div className="teacher-authoring-heading"><h2>Assign students</h2><p>Enter student account IDs to assign this test. Invitations are queued when applicable.</p></div><form onSubmit={(event) => void assign(event)}><FormField id="teacher-assignment-student-ids" label="Student account IDs" hint="Separate IDs with commas, spaces or new lines."><textarea id="teacher-assignment-student-ids" onChange={(event) => setStudentIds(event.currentTarget.value)} rows={5} value={studentIds} /></FormField><Button disabled={busy || !studentIds.trim()} type="submit">{busy ? 'Assigning…' : 'Create assignments'}</Button></form>{message ? <p className="form-field__message" role="status">{message}</p> : null}{error ? <p className="admin-error-notice" role="alert">{error}</p> : null}</Card>
    </> : null}
  </div>
}

export function TeacherStandingsPage() {
  const [testId, setTestId] = useState(''); const [cursor, setCursor] = useState('')
  const tests = useRemoteLoader('teacher-eligible-tests', loadEligibleTestsSelection)
  const eligible = tests.state.status === 'loaded' ? tests.state.data : []
  const selectedTestId = selectedEligibleTeacherTestId(eligible, testId)
  const standings = useRemoteLoader(`${selectedTestId}|${cursor}`, loadStandingsSelection)
  const rows = standings.state.status === 'loaded' ? standings.state.data.items : []
  const topScore = rows.length ? Math.max(...rows.map((row) => row.total)) : null
  return <div className="page-stack teacher-authoring-page"><PageHeading description="Compare student rankings and scores for the selected assessment." eyebrow="Teacher workspace" title="Standings" /><Card className="teacher-analytics-toolbar"><label className="problem-bank-filter" htmlFor="teacher-standings-test"><span>Assessment</span><select id="teacher-standings-test" onChange={(event) => { setTestId(event.currentTarget.value); setCursor('') }} value={selectedTestId}><option value="">Choose an assessment</option>{eligible.map((test) => <option key={test.id} value={test.id}>{test.title}</option>)}</select></label></Card>{tests.state.status === 'loaded' && !eligible.length ? <EmptyAnalytics title="No standings available" message="Publish an assessment and release standings before viewing this leaderboard." /> : null}{!selectedTestId && eligible.length ? <EmptyAnalytics title="Choose an assessment" message="Select an assessment to view its server-calculated ranks and totals." /> : null}{standings.state.status === 'loading' && selectedTestId ? <AnalyticsSkeleton /> : null}{standings.state.status === 'error' || standings.state.status === 'unavailable' ? <div className="analytics-error" role="alert">{standings.state.message}<Button onClick={() => standings.refresh()} type="button" variant="secondary">Try again</Button></div> : null}{selectedTestId && standings.state.status === 'loaded' ? <Card className="teacher-standings-card"><div className="teacher-standings-status"><span className={`analytics-release-badge ${standings.state.data.enabled && standings.state.data.releasedAt ? 'is-released' : ''}`}>{standings.state.data.enabled ? (standings.state.data.releasedAt ? 'Standings released' : 'Standings enabled · awaiting release') : 'Standings disabled'}</span>{standings.state.data.releasedAt ? <time dateTime={standings.state.data.releasedAt}>Released {formatDate(standings.state.data.releasedAt)}</time> : null}</div>{rows.length ? <><div className="analytics-kpi-grid analytics-kpi-grid--standings"><MetricCard icon="#" label="Ranked students" value={String(rows.length)} /><MetricCard icon="★" label="Top total" value={topScore === null ? '—' : formatScore(topScore)} /><MetricCard icon="↕" label="Current page" value={standings.state.data.nextCursor ? 'Partial' : 'Complete'} /></div><div className="problem-table-scroll" role="region" aria-label="Teacher standings leaderboard" tabIndex={0}><table className="problem-table teacher-standings-table"><thead><tr><th>Rank</th><th>Student</th><th>Total score</th></tr></thead><tbody>{rows.map((row) => <tr key={`${row.rank}-${row.studentId}`}><td><span className={`rank-badge rank-badge--${row.rank <= 3 ? row.rank : 'other'}`}>{row.rank}</span></td><th scope="row"><code>{row.studentId}</code></th><td className="standings-score">{formatScore(row.total)}</td></tr>)}</tbody></table></div></> : <EmptyAnalytics title="No standings returned" message="The assessment has no eligible ranking rows yet." />}{standings.state.data.nextCursor ? <Button onClick={() => setCursor(standings.state.status === 'loaded' ? standings.state.data.nextCursor ?? '' : '')} type="button" variant="secondary">Load next page</Button> : null}</Card> : null}</div>
}

export function TeacherAnalyticsPage() {
  const [testId, setTestId] = useState(''); const [problemId, setProblemId] = useState('')
  const tests = useRemoteLoader('teacher-eligible-tests', loadEligibleTestsSelection)
  const eligible = tests.state.status === 'loaded' ? tests.state.data : []
  const selectedTestId = selectedEligibleTeacherTestId(eligible, testId)
  const analytics = useRemoteLoader(`${selectedTestId}|${problemId}`, loadAnalyticsSelection)
  const analyticsItems = analytics.state.status === 'loaded' ? analytics.state.data : []
  const titleKey = analyticsItems.map((item) => item.problemId).join('|')
  const titles = useRemoteLoader(titleKey, loadAnalyticsTitles)
  const titleMap = titles.state.status === 'loaded' ? titles.state.data : {}
  return <div className="page-stack teacher-authoring-page"><PageHeading description="Understand outcomes and scores across the selected assessment." eyebrow="Teacher workspace" title="Analytics" /><Card className="teacher-analytics-toolbar"><div className="analytics-selector-grid"><label className="problem-bank-filter" htmlFor="teacher-analytics-test"><span>Assessment</span><select id="teacher-analytics-test" onChange={(event) => { setTestId(event.currentTarget.value); setProblemId('') }} value={selectedTestId}><option value="">Choose an assessment</option>{eligible.map((test) => <option key={test.id} value={test.id}>{test.title}</option>)}</select></label><label className="problem-bank-filter" htmlFor="teacher-analytics-problem"><span>Problem filter</span><select disabled={!analyticsItems.length} id="teacher-analytics-problem" onChange={(event) => setProblemId(event.currentTarget.value)} value={problemId}><option value="">All problems</option>{analyticsItems.map((item) => <option key={item.problemId} value={item.problemId}>{titleMap[item.problemId] || `Problem ${shortId(item.problemId)}`}</option>)}</select></label></div></Card>{tests.state.status === 'loaded' && !eligible.length ? <EmptyAnalytics title="No analytics available" message="Publish an assessment and release results before viewing analytics." /> : null}{!selectedTestId && eligible.length ? <EmptyAnalytics title="Choose an assessment" message="Select an assessment to load its outcome dashboard." /> : null}{analytics.state.status === 'loading' && selectedTestId ? <AnalyticsSkeleton /> : null}{analytics.state.status === 'error' || analytics.state.status === 'unavailable' ? <div className="analytics-error" role="alert">{analytics.state.message}<Button onClick={() => analytics.refresh()} type="button" variant="secondary">Try again</Button></div> : null}{selectedTestId && analytics.state.status === 'loaded' && !analyticsItems.length ? <EmptyAnalytics title="No evaluated results" message="No evaluated results were returned for this assessment yet." /> : null}{selectedTestId && analytics.state.status === 'loaded' && analyticsItems.length ? <div className="analytics-dashboard"><div className="analytics-kpi-grid"><MetricCard icon="%" label="Acceptance rate" value={formatAnalyticsPercent(weightedAnalyticsAcceptance(analyticsItems))} /><MetricCard icon="Σ" label="Average score" value={formatScore(weightedAnalyticsAverage(analyticsItems))} /><MetricCard icon="✓" label="Evaluated results" value={String(analyticsItems.reduce((sum, item) => sum + analyticsVerdictTotal(item), 0))} /></div>{analyticsItems.map((item) => <AnalyticsProblemCard key={item.problemId} item={item} title={titleMap[item.problemId] || `Problem ${shortId(item.problemId)}`} />)}</div> : null}</div>
}

function shortId(value: string) { return value.length > 12 ? `${value.slice(0, 8)}…${value.slice(-4)}` : value }
function formatScore(value: number) { return Number.isInteger(value) ? String(value) : value.toFixed(2) }
function MetricCard({ icon, label, value }: { icon: string; label: string; value: string }) { return <article className="analytics-kpi-card"><span aria-hidden="true" className="analytics-kpi-icon">{icon}</span><div><p>{label}</p><strong>{value}</strong></div></article> }
function EmptyAnalytics({ title, message }: { title: string; message: string }) { return <Card className="analytics-empty" role="status"><span aria-hidden="true" className="analytics-empty-icon">◌</span><h2>{title}</h2><p>{message}</p></Card> }
function AnalyticsSkeleton() { return <div aria-label="Loading analytics" className="analytics-skeleton" role="status"><span /><span /><span /></div> }
function AnalyticsProblemCard({ item, title }: { item: import('../../api/teacherReview').TeacherAnalytics; title: string }) {
  const total = analyticsVerdictTotal(item), maxScoreCount = Math.max(1, ...item.scoreDistribution.map((entry) => entry.count))
  const colors: Record<string, string> = { Accepted: '#18b889', 'Wrong Answer': '#ef6b73', 'Compilation Error': '#f3b45b', 'Runtime Error': '#d98a43', Pending: '#54b7d8' }
  return <section className="analytics-problem-card"><div className="analytics-problem-heading"><div><span className="analytics-eyebrow">Problem analytics</span><h2>{title}</h2><code>{shortId(item.problemId)}</code></div><span className="analytics-result-count">{total} evaluated</span></div><div className="analytics-problem-grid"><div className="analytics-chart-panel"><h3>Verdict distribution</h3><div className="analytics-donut-layout"><svg aria-label={`${title} verdict distribution`} className="analytics-donut" role="img" viewBox="0 0 42 42"><circle className="analytics-donut-track" cx="21" cy="21" r="15.9155" /><circle className="analytics-donut-hole" cx="21" cy="21" r="10" />{item.verdictCounts.map((entry, index, entries) => { const length = total ? entry.count / total * 100 : 0; const offset = entries.slice(0, index).reduce((sum, previous) => sum + (total ? previous.count / total * 100 : 0), 0); return <circle className="analytics-donut-segment" cx="21" cy="21" key={entry.verdict} r="15.9155" stroke={colors[entry.verdict] || '#7692a8'} strokeDasharray={`${length} ${100 - length}`} strokeDashoffset={-offset} /> })}</svg><ul className="analytics-legend">{item.verdictCounts.map((entry) => <li key={entry.verdict}><span aria-hidden="true" style={{ backgroundColor: colors[entry.verdict] || '#7692a8' }} /> <span>{entry.verdict}</span><strong>{entry.count}</strong></li>)}</ul></div></div><div className="analytics-chart-panel"><h3>Score distribution</h3><div aria-label={`${title} score distribution`} className="analytics-bars" role="img">{item.scoreDistribution.length ? item.scoreDistribution.map((entry) => <div className="analytics-bar-row" key={entry.score}><span>{formatScore(entry.score)}</span><div className="analytics-bar-track"><span style={{ width: `${entry.count / maxScoreCount * 100}%` }} /></div><strong>{entry.count}</strong></div>) : <p className="analytics-chart-empty">No score distribution returned.</p>}</div></div></div></section>
}

function DefinitionList({ items }: { items: string[] }) {
  return <ul className="teacher-workflow-list">{items.map((item) => <li key={item}>{item}</li>)}</ul>
}
