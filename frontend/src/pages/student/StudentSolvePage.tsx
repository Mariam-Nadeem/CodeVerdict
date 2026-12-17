import Editor from '@monaco-editor/react'
import DOMPurify from 'dompurify'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ApiError, isExpiredSessionResponse } from '../../api/client'
import { parseStudentProblem, parseStudentTestDetail } from '../../api/studentContracts'
import { useRemoteResource } from '../../api/useRemoteResource'
import { canShowStudentEditor, historyRestoreDelta, loadStudentDraft, saveStudentDraft, studentApiErrorMessage, studentRemoteErrorMessage, STUDENT_DRAFT_DEBOUNCE_MS } from '../../api/studentWorkspace'
import { PageHeading } from '../../components/common/PageHeading'
import { FormField } from '../../components/forms/FormField'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { renderMarkdownPreview } from '../teacher/markdownPreview'
import { useSession } from '../../auth/session'

export function StudentSolvePage() {
  const { refresh: refreshSession } = useSession()
  const { testId = '', problemId = '' } = useParams<{ testId: string; problemId: string }>()
  const test = useRemoteResource(`/tests/${encodeURIComponent(testId)}`, parseStudentTestDetail)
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
      setDraftMessage(saved.savedAt ? `Draft restored from ${saved.savedAt}.` : 'No saved draft exists yet; starter code is shown when available.')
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
        setDraftMessage(`Draft saved by the service at ${result.savedAt}.`)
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
    } catch (error) {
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
    <PageHeading description="The server verifies test membership, timing, allowed languages and problem access." eyebrow="Student solve view" title={problem.state.status === 'loaded' ? problem.state.data.title : 'Solve problem'} />
    {test.state.status === 'error' && test.state.code === 'START_REQUIRED' ? <p className="student-integration-notice" role="status">Start or resume this test before opening its active problem details. <Link className="text-link" to={`/student/tests/${encodeURIComponent(testId)}`}>Open test overview</Link>.</p> : null}
    {(test.state.status === 'error' && test.state.code !== 'START_REQUIRED' || test.state.status === 'unavailable') ? <><p className="admin-error-notice" role="alert">{studentRemoteErrorMessage(test.state)}</p><Button onClick={test.refresh} type="button" variant="secondary">Retry loading test</Button></> : null}
    {test.state.status === 'loaded' && (problem.state.status === 'error' || problem.state.status === 'unavailable') ? <><p className="admin-error-notice" role="alert">{studentRemoteErrorMessage(problem.state)}</p><Button onClick={problem.refresh} type="button" variant="secondary">Retry loading problem</Button></> : null}
    {(test.state.status === 'loading' || test.state.status === 'loaded' && problem.state.status === 'loading') ? <p aria-live="polite" className="student-integration-notice">Loading server-authorized problem details…</p> : null}
    {showEditor && problem.state.status === 'loaded' ? <div className="student-solve-grid">
      <Card className="student-problem-card">
        <h2>Problem statement</h2><div className="student-markdown-content" dangerouslySetInnerHTML={{ __html: statementHtml }} />
        <h3>Input format</h3><div className="student-markdown-content">{problem.state.data.inputFormat}</div>
        <h3>Output format</h3><div className="student-markdown-content">{problem.state.data.outputFormat}</div>
        <h3>Constraints</h3><div className="student-markdown-content">{problem.state.data.constraints}</div>
        <p>Time limit: {problem.state.data.timeMs} ms · Memory limit: {problem.state.data.memoryMiB} MiB · Marks: {problem.state.data.marks}</p>
        <h2>Public examples</h2>
        {problem.state.data.examples.map((example, index) => <section className="student-example" key={index}><h3>Example {index + 1}</h3><h4>Input</h4><pre>{example.input ?? ''}</pre><h4>Expected output</h4><pre>{example.expected ?? ''}</pre></section>)}
      </Card>
      <Card className="student-code-card">
        <FormField id="student-language" label="Programming language" hint="Unsaved changes are saved before switching languages."><select disabled={draftState === 'saving' || draftState === 'loading'} id="student-language" onChange={(event) => { void selectLanguage(event.currentTarget.value) }} value={language}><option value="">Select an allowed language</option>{availableLanguages.map((item) => <option key={item} value={item}>{item}</option>)}</select></FormField>
        {language ? <>
          <span className="role-badge">Draft revision {revision}</span>
          <div className="student-monaco-frame"><Editor height="min(58vh, 38rem)" language={language === 'C++' ? 'cpp' : language.toLowerCase() === 'javascript' ? 'javascript' : language.toLowerCase()} onChange={(value) => { setSource(value ?? ''); setDraftState('loaded'); setDirty(true) }} options={{ ariaLabel: 'Student source code editor', automaticLayout: true, fontSize: 14, minimap: { enabled: false }, readOnly: draftState === 'loading' || draftState === 'saving', scrollBeyondLastLine: false, tabSize: 4 }} theme="vs" value={source} /></div>
          <span className="role-badge">{draftState === 'saving' ? 'Saving…' : dirty ? 'Changes pending' : 'Draft synchronized'}</span>
          {draftMessage ? <p className={draftState === 'error' ? 'admin-error-notice' : 'form-field__message'} role={draftState === 'error' ? 'alert' : 'status'}>{draftMessage}</p> : null}
          {draftState === 'error' && !dirty && draftRetryable ? <Button onClick={() => { setDraftState('loading'); setDraftMessage('Retrying the saved draft request…'); setDraftLoadRevision((current) => current + 1) }} type="button" variant="secondary">Retry loading draft</Button> : null}
          {draftState === 'error' && dirty && draftRetryable ? <Button onClick={() => { setDraftState('loaded'); setDraftMessage('Retrying the save with the current draft revision…') }} type="button" variant="secondary">Retry draft save</Button> : null}
        </> : <p className="form-field__message">Select a language returned by the test service to load its authorized draft or starter code.</p>}
        <FormField id="student-custom-input" label="Custom input (optional)" hint="Execution is currently unavailable; this input is not sent unless run support becomes available."><textarea id="student-custom-input" onChange={(event) => setCustomInput(event.currentTarget.value)} rows={4} value={customInput} /></FormField>
        <div className="student-solve-actions"><Button disabled title="Backend execution currently returns EXECUTION_UNAVAILABLE" type="button" variant="secondary">Run public cases — unavailable</Button><Button disabled title="Backend execution currently returns EXECUTION_UNAVAILABLE" type="button">Submit solution — unavailable</Button></div>
        <p className="form-field__message">Drafts are saved to the authenticated service per test, problem and language. Running and submitting are unavailable in the backend; no results are simulated. {source.length} source characters are currently in page memory.</p>
      </Card>
    </div> : null}
  </div>
}
