import { AssessmentClock } from './AssessmentClock'
import { useCountdown } from './useCountdown'
import { Verdict } from './Verdict'
import { formatDate } from '../../utils/display'
import { actionError, useNotice } from '../../components/common/useNotice'
import Editor from '@monaco-editor/react'
import DOMPurify from 'dompurify'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ApiError, isExpiredSessionResponse } from '../../api/client'
import { parseStudentProblem, parseStudentTestDetail } from '../../api/studentContracts'
import { useRemoteResource } from '../../api/useRemoteResource'
import { canShowStudentEditor, createStudentRun, createStudentSubmission, historyRestoreDelta, loadStudentDraft, loadStudentRun, loadStudentSubmission, newSubmissionIdempotencyKey, saveStudentDraft, studentApiErrorMessage, studentRemoteErrorMessage, STUDENT_DRAFT_DEBOUNCE_MS } from '../../api/studentWorkspace'
import type { StudentRunResult, StudentSubmission } from '../../api/studentContracts'
import { PageHeading } from '../../components/common/PageHeading'
import { FormField } from '../../components/forms/FormField'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { renderMarkdownPreview } from '../teacher/markdownPreview'
import { useSession } from '../../auth/session'

export function StudentSolvePage() {
  const notify = useNotice()
  const { refresh: refreshSession } = useSession()
  const { testId = '', problemId = '' } = useParams<{ testId: string; problemId: string }>()
  const test = useRemoteResource(`/tests/${encodeURIComponent(testId)}`, parseStudentTestDetail)
  const activeTest = test.state.status === 'loaded' ? test.state.data : undefined
  const remaining = useCountdown(activeTest)
  const problem = useRemoteResource(`/tests/${encodeURIComponent(testId)}/problems/${encodeURIComponent(problemId)}`, parseStudentProblem)
  const [language, setLanguage] = useState('')
  const [source, setSource] = useState('')
  const [revision, setRevision] = useState(0)
  const [dirty, setDirty] = useState(false)
  const [draftState, setDraftState] = useState<'idle' | 'loading' | 'loaded' | 'saving' | 'error'>('idle')
  const [draftMessage, setDraftMessage] = useState('')
  const [draftRetryable, setDraftRetryable] = useState(false)
  const [draftLoadRevision, setDraftLoadRevision] = useState(0)
  const historyIndex = useRef<number | null>(null)
  const [customInput, setCustomInput] = useState('')
  const [running, setRunning] = useState(false)
  const [runId, setRunId] = useState('')
  const [runResult, setRunResult] = useState<StudentRunResult | null>(null)
  const [runMessage, setRunMessage] = useState('')
  const [runPollRevision, setRunPollRevision] = useState(0)
  const runLock = useRef(false)
  const [submitting, setSubmitting] = useState(false)
  const [submissionId, setSubmissionId] = useState('')
  const [submissionResult, setSubmissionResult] = useState<StudentSubmission | null>(null)
  const [submissionMessage, setSubmissionMessage] = useState('')
  const [submissionPollRevision, setSubmissionPollRevision] = useState(0)
  const submissionLock = useRef(false)
  const submissionRequest = useRef<{ signature: string; key: string } | null>(null)
  const languageSwitchLock = useRef(false)
  const availableLanguages = test.state.status === 'loaded' ? test.state.data.allowedLanguages : []
  const problemData = problem.state.status === 'loaded' ? problem.state.data : null
  const showEditor = canShowStudentEditor(test.state.status, problem.state.status)
  const statementHtml = useMemo(() => problemData ? renderMarkdownPreview(problemData.statementMarkdown, (html) => DOMPurify.sanitize(html)) : '', [problemData])
  const key = useMemo(() => language ? `/tests/${encodeURIComponent(testId)}/drafts/${encodeURIComponent(problemId)}/${encodeURIComponent(language)}` : '', [language, problemId, testId])

  useEffect(() => {
    if (!dirty) return
    const warnBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ''
    }
    const confirmNavigation = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const target = event.target instanceof Element ? event.target.closest('a[href], [data-student-sign-out]') : null
      if (!target) return
      if (target instanceof HTMLAnchorElement && (target.target === '_blank' || target.hasAttribute('download'))) return
      if (target instanceof HTMLAnchorElement) {
        const destination = new URL(target.href, window.location.href)
        if (destination.origin === window.location.origin && destination.pathname === window.location.pathname && destination.search === window.location.search && destination.hash === window.location.hash) return
      }
      if (!window.confirm('Your code has not been confirmed saved by the service. Leave this page anyway?')) {
        event.preventDefault()
        event.stopImmediatePropagation()
      }
    }
    const stateIndex = (value: unknown) => typeof value === 'object' && value !== null && 'idx' in value && typeof value.idx === 'number' && Number.isSafeInteger(value.idx) ? value.idx : null
    historyIndex.current = stateIndex(window.history.state)
    const confirmHistoryNavigation = (event: PopStateEvent) => {
      const previousIndex = historyIndex.current
      const nextIndex = stateIndex(event.state)
      if (previousIndex === null || nextIndex === null || previousIndex === nextIndex) return
      const restoreBy = historyRestoreDelta(previousIndex, nextIndex)
      if (restoreBy === null) return
      if (!window.confirm('Your code has not been confirmed saved by the service. Leave this page anyway?')) {
        event.stopImmediatePropagation()
        if (restoreBy !== 0) window.history.go(restoreBy)
        return
      }
      historyIndex.current = nextIndex
    }
    window.addEventListener('beforeunload', warnBeforeUnload)
    document.addEventListener('click', confirmNavigation, true)
    window.addEventListener('popstate', confirmHistoryNavigation, true)
    return () => {
      window.removeEventListener('beforeunload', warnBeforeUnload)
      document.removeEventListener('click', confirmNavigation, true)
      window.removeEventListener('popstate', confirmHistoryNavigation, true)
    }
  }, [dirty])

  useEffect(() => {
    if (!language || !problemData) return
    let active = true
    const controller = new AbortController()
    loadStudentDraft(testId, problemId, language, controller.signal).then((saved) => {
      if (!active) return
      setRevision(saved.revision)
      setSource(saved.source ?? problemData.starters[language] ?? '')
      setDirty(false)
      setDraftState('loaded')
      setDraftMessage(saved.savedAt ? `Draft restored from ${formatDate(saved.savedAt)}.` : 'No saved draft exists yet; starter code is shown when available.')
      setDraftRetryable(false)
    }).catch((error: unknown) => {
      if (!active) return
      if (isExpiredSessionResponse(error)) void refreshSession()
      setDraftState('error')
      setDraftRetryable(error instanceof ApiError && (error.status === 0 || error.status >= 500 || error.code === 'CSRF'))
      setDraftMessage(studentApiErrorMessage(error))
    })
    return () => { active = false; controller.abort() }
  }, [key, language, problemData, testId, problemId, refreshSession, draftLoadRevision])

  useEffect(() => {
    if (!key || !dirty || draftState !== 'loaded') return
    const timer = window.setTimeout(() => {
      setDraftState('saving')
      setDraftMessage('Saving this problem and language draft…')
      saveStudentDraft(testId, problemId, language, { revision, source }).then((result) => {
        setRevision(result.revision)
        setDirty(false)
        setDraftState('loaded')
        setDraftMessage(`Saved ${formatDate(result.savedAt)}.`)
        setDraftRetryable(false)
      }).catch((error: unknown) => {
        if (isExpiredSessionResponse(error)) void refreshSession()
        setDirty(true)
        setDraftState('error')
        setDraftRetryable(error instanceof ApiError && (error.status === 0 || error.status >= 500 || error.code === 'CSRF'))
        setDraftMessage(`${studentApiErrorMessage(error)} Your source remains in this page, but the service has not confirmed this save.`)
      })
    }, STUDENT_DRAFT_DEBOUNCE_MS)
    return () => window.clearTimeout(timer)
  }, [key, dirty, draftState, revision, source, testId, problemId, language, refreshSession])

  useEffect(() => {
    if (!runId || runResult?.status === 'finished') return
    const controller = new AbortController()
    let active = true
    let timer = 0
    const poll = async () => {
      while (active) {
        try {
          const result = await loadStudentRun(runId, controller.signal)
          if (!active) return
          setRunResult(result)
          setRunMessage('')
          if (result.status === 'finished') {
            notify('info', 'Run complete. Review the verdict below.')
            return
          }
        } catch (error) {
          if (!active || error instanceof DOMException && error.name === 'AbortError') return
          if (isExpiredSessionResponse(error)) void refreshSession()
          setRunMessage(studentApiErrorMessage(error))
          if (error instanceof ApiError && error.status > 0 && error.status < 500) return
        }
        await new Promise<void>((resolve) => { timer = window.setTimeout(resolve, 1200) })
      }
    }
    void poll()
    return () => { active = false; controller.abort(); window.clearTimeout(timer) }
  }, [runId, runResult?.status, runPollRevision, refreshSession, notify])

  useEffect(() => {
    if (!submissionId || submissionResult?.status === 'finished') return
    const controller = new AbortController()
    let active = true
    let timer = 0
    const poll = async () => {
      while (active) {
        try {
          const result = await loadStudentSubmission(submissionId, controller.signal)
          if (!active) return
          setSubmissionResult(result)
          setSubmissionMessage('')
          if (result.status === 'finished') {
            notify('info', 'Evaluation complete. Review the submission below.')
            return
          }
        } catch (error) {
          if (!active || error instanceof DOMException && error.name === 'AbortError') return
          if (isExpiredSessionResponse(error)) void refreshSession()
          setSubmissionMessage(studentApiErrorMessage(error))
          if (error instanceof ApiError && error.status > 0 && error.status < 500) return
        }
        await new Promise<void>((resolve) => { timer = window.setTimeout(resolve, 1200) })
      }
    }
    void poll()
    return () => { active = false; controller.abort(); window.clearTimeout(timer) }
  }, [submissionId, submissionResult?.status, submissionPollRevision, refreshSession, notify])

  async function runCode() {
    if (remaining === 0 || !showEditor || !language || runLock.current || dirty || draftState !== 'loaded') return
    runLock.current = true; setRunning(true); setRunMessage(''); setRunId(''); setRunResult(null)
    try {
      const receipt = await createStudentRun({ testId, problemId, language, source, ...(customInput ? { customInput } : {}) })
      setRunId(receipt.id); setRunMessage('Run accepted. Waiting for results…')
      notify('info', 'Run accepted. Waiting for results.')
    } catch (error) { notify('error', actionError);
      if (isExpiredSessionResponse(error)) void refreshSession()
      setRunMessage(studentApiErrorMessage(error))
    } finally { runLock.current = false; setRunning(false) }
  }

  async function submitCode() {
    if (remaining === 0 || !showEditor || !language || submissionLock.current || dirty || draftState !== 'loaded') return
    submissionLock.current = true; setSubmitting(true); setSubmissionMessage(''); setSubmissionId(''); setSubmissionResult(null)
    const signature = `${testId}\0${problemId}\0${language}\0${source}`
    try {
      if (submissionRequest.current?.signature !== signature) submissionRequest.current = { signature, key: newSubmissionIdempotencyKey() }
      const receipt = await createStudentSubmission({ testId, problemId, language, source }, submissionRequest.current.key)
      submissionRequest.current = null
      setSubmissionId(receipt.id); setSubmissionMessage('Submission received. Waiting for evaluation…')
      notify('info', 'Submission received. Evaluation pending.')
    } catch (error) { notify('error', actionError);
      if (isExpiredSessionResponse(error)) void refreshSession()
      setSubmissionMessage(studentApiErrorMessage(error))
    } finally { submissionLock.current = false; setSubmitting(false) }
  }

  async function selectLanguage(nextLanguage: string) {
    if (!nextLanguage || nextLanguage === language || draftState === 'loading' || draftState === 'saving' || languageSwitchLock.current) return
    if (!dirty) {
      setDraftState('loading')
      setDraftMessage('')
      setSource('')
      setLanguage(nextLanguage)
      return
    }
    languageSwitchLock.current = true
    setDraftState('saving')
    setDraftMessage('Saving the current language draft before switching…')
    try {
      const result = await saveStudentDraft(testId, problemId, language, { revision, source })
      setRevision(result.revision)
      setDirty(false)
      setDraftState('loading')
      setDraftMessage('')
      setSource('')
      setLanguage(nextLanguage)
    } catch (error) { notify('error', actionError);
      if (isExpiredSessionResponse(error)) void refreshSession()
      setDirty(true)
      setDraftState('error')
      setDraftRetryable(error instanceof ApiError && (error.status === 0 || error.status >= 500 || error.code === 'CSRF'))
      setDraftMessage(`${studentApiErrorMessage(error)} The language was not changed, and the current source remains in this page.`)
    } finally {
      languageSwitchLock.current = false
    }
  }

  return <div className="page-stack student-solve-page">
    <PageHeading description="Read the requirements, run public examples and submit your solution." eyebrow="Coding workspace" title={problem.state.status === 'loaded' ? problem.state.data.title : 'Solve problem'} />
    {test.state.status === 'error' && test.state.code === 'START_REQUIRED' ? <p className="student-integration-notice" role="status">Start or resume this test before opening its active problem details. <Link className="text-link" to={`/student/tests/${encodeURIComponent(testId)}`}>Open test overview</Link>.</p> : null}
    {(test.state.status === 'error' && test.state.code !== 'START_REQUIRED' || test.state.status === 'unavailable') ? <><p className="admin-error-notice" role="alert">{studentRemoteErrorMessage(test.state)}</p><Button onClick={test.refresh} type="button" variant="secondary">Retry loading test</Button></> : null}
    {test.state.status === 'loaded' && (problem.state.status === 'error' || problem.state.status === 'unavailable') ? <><p className="admin-error-notice" role="alert">{studentRemoteErrorMessage(problem.state)}</p><Button onClick={problem.refresh} type="button" variant="secondary">Retry loading problem</Button></> : null}
    {(test.state.status === 'loading' || test.state.status === 'loaded' && problem.state.status === 'loading') ? <p aria-live="polite" className="student-integration-notice">Loading problem…</p> : null}
    {activeTest && <AssessmentClock title={activeTest.title} seconds={remaining} />}
    {showEditor && problem.state.status === 'loaded' ? <div className="student-solve-grid">
      <Card className="student-problem-card">
        <div className="problem-limits">
          <b>{problem.state.data.marks} marks</b>
          <span>{problem.state.data.timeMs} ms</span>
          <span>{problem.state.data.memoryMiB} MiB</span>
        </div>
        <h2>Problem statement</h2><div className="student-markdown-content" dangerouslySetInnerHTML={{ __html: statementHtml }} />
        <h3>Input format</h3><div className="student-markdown-content">{problem.state.data.inputFormat}</div>
        <h3>Output format</h3><div className="student-markdown-content">{problem.state.data.outputFormat}</div>
        <h3>Constraints</h3><div className="student-markdown-content">{problem.state.data.constraints}</div>
        <h2>Public examples</h2>
        {problem.state.data.examples.map((example, index) => <section className="student-example" key={index}><h3>Example {index + 1}</h3><h4>Input</h4><pre>{example.input ?? ''}</pre><h4>Expected output</h4><pre>{example.expected ?? ''}</pre></section>)}
      </Card>
      <Card className="student-code-card">
        <div className="code-heading"><h2>Solution</h2>
          {language && <span role="status">{draftState === 'error' ? 'Draft unavailable' : draftState === 'loading' ? 'Loading…' : draftState === 'saving' ? 'Saving…' : dirty ? 'Changes pending' : 'Ready'} · v{revision}</span>}
        </div>
        <FormField id="student-language" label="Programming language" hint="Unsaved changes are saved before switching languages."><select disabled={remaining === 0 || draftState === 'saving' || draftState === 'loading'} id="student-language" onChange={(event) => { void selectLanguage(event.currentTarget.value) }} value={language}><option value="">Select an allowed language</option>{availableLanguages.map((item) => <option key={item} value={item}>{item}</option>)}</select></FormField>
        {language ? <>
          <div className="student-monaco-frame"><Editor height="min(58vh, 38rem)" language={language === 'C++' ? 'cpp' : language.toLowerCase() === 'javascript' ? 'javascript' : language.toLowerCase()} onChange={(value) => { setSource(value ?? ''); setDraftState('loaded'); setDirty(true) }} options={{ ariaLabel: 'Student source code editor', automaticLayout: true, fontSize: 14, minimap: { enabled: false }, readOnly: remaining === 0 || draftState === 'loading' || draftState === 'saving', scrollBeyondLastLine: false, tabSize: 4 }} theme="vs-dark" value={source} /></div>
          {draftMessage ? <p className={draftState === 'error' ? 'admin-error-notice' : 'form-field__message'} role={draftState === 'error' ? 'alert' : 'status'}>{draftMessage}</p> : null}
          {draftState === 'error' && !dirty && draftRetryable ? <Button onClick={() => { setDraftState('loading'); setDraftMessage('Retrying the saved draft request…'); setDraftLoadRevision((current) => current + 1) }} type="button" variant="secondary">Retry loading draft</Button> : null}
          {draftState === 'error' && dirty && draftRetryable ? <Button onClick={() => { setDraftState('loaded'); setDraftMessage('Retrying the save with the current draft revision…') }} type="button" variant="secondary">Retry draft save</Button> : null}
        </> : <p className="form-field__message">Choose a language to open your draft or starter code.</p>}
        <FormField id="student-custom-input" label="Custom input (optional)" hint="A run evaluates public cases and this custom input only. It does not create a submission or academic grade."><textarea id="student-custom-input" onChange={(event) => setCustomInput(event.currentTarget.value)} rows={4} value={customInput} /></FormField>
        <div className="student-solve-actions"><Button disabled={remaining === 0 || running || submitting || dirty || draftState !== 'loaded' || !language} onClick={() => void runCode()} type="button" variant="secondary">{running ? 'Requesting run…' : 'Run public cases'}</Button><Button disabled={remaining === 0 || running || submitting || dirty || draftState !== 'loaded' || !language} onClick={() => void submitCode()} type="button">{submitting ? 'Submitting…' : 'Submit solution'}</Button></div>
        {runId ? <section aria-label="Run result" className="student-execution-result"><h3>Run status</h3><p role="status">{runResult ? `${runResult.status}${runResult.verdict ? ` · ${runResult.verdict}` : ''}` : runMessage || 'Checking with the service…'}</p>{runMessage && runResult ? <p className="admin-error-notice" role="alert">{runMessage} <Button onClick={() => { setRunMessage(''); setRunPollRevision((current) => current + 1) }} type="button" variant="secondary">Retry status</Button></p> : null}{runResult?.status === 'finished' ? <><p>Run verdict: <Verdict value={runResult.verdict ?? 'Not returned'} /></p>{runResult.cases.map((item, index) => <article className="student-run-case" key={`${runResult.id}-${index}`}><h4>Public/custom case {index + 1} · <Verdict value={item.verdict ?? 'Pending'} /></h4><pre><b>Input</b>{'\n'}{item.input}{item.expected !== null ? `\n\nExpected output\n${item.expected}` : ''}{item.actual !== null ? `\n\nActual output\n${item.actual}` : ''}</pre>{item.timeMs !== undefined || item.memoryKiB !== undefined ? <p>{item.timeMs !== undefined ? `${item.timeMs} ms` : ''}{item.timeMs !== undefined && item.memoryKiB !== undefined ? ' · ' : ''}{item.memoryKiB !== undefined ? `${item.memoryKiB} KiB` : ''}</p> : null}</article>)}</> : null}</section> : null}
        {submissionId ? <section aria-label="Submission status" className="student-execution-result"><h3>Submission status</h3><p>{submissionResult ? `${submissionResult.status}${submissionResult.verdict ? ` · ${submissionResult.verdict}` : ''}` : submissionMessage || 'Checking with the service…'}</p>{submissionMessage && submissionResult ? <p className="admin-error-notice" role="alert">{submissionMessage} <Button onClick={() => { setSubmissionMessage(''); setSubmissionPollRevision((current) => current + 1) }} type="button" variant="secondary">Retry status</Button></p> : null}{submissionResult?.execution ? <><p>Passed: {submissionResult.execution.passed} / {submissionResult.execution.total} · Skipped: {submissionResult.execution.skipped}</p>{submissionResult.execution.hiddenFailures.map((failure, index) => <p key={`${submissionResult.id}-hidden-${index}`}>Hidden evaluation reported a failure: {failure.verdict}</p>)}</> : null}<Link className="text-link" to={`/student/submissions/${encodeURIComponent(submissionId)}`}>Open submission history detail</Link></section> : null}
        {runMessage && !runResult && !runId ? <p className="admin-error-notice" role="alert">{runMessage}</p> : null}
        {submissionMessage && !submissionResult && !submissionId ? <p className="admin-error-notice" role="alert">{submissionMessage}</p> : null}
        <p className="form-field__message">Drafts save automatically for each language · {source.length} characters</p>
      </Card>
    </div> : null}
  </div>
}
