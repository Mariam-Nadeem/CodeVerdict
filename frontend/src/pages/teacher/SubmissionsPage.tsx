import { useWorkspaceFilter } from '../../layouts/useWorkspaceFilter'
import { actionError, useNotice } from '../../components/common/useNotice'
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ApiError, apiGet } from '../../api/client'
import { useRemoteLoader } from '../../api/useRemoteResource'
import { createSingleFlightCsvDownload, loadTeacherSubmissions, parseTeacherSubmissionDetail, pollTeacherProblemRejudgeProgress, requestTeacherProblemRejudge, teacherProblemRejudgeErrorMessage, teacherResultsCsvErrorMessage, type TeacherProblemRejudgeProgress, type TeacherSubmissionSummary } from '../../api/teacherReview'
import { PageHeading } from '../../components/common/PageHeading'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { submissionVerdicts, type SubmissionVerdict } from './submissionModel'
import { compactIdentifier } from '../../utils/display'

const jobStates = ['pending', 'leased', 'retry', 'exhausted', 'succeeded'] as const
type JobState = (typeof jobStates)[number]

export function SubmissionsPage() {
  const notify = useNotice()
  const [params, setParams] = useSearchParams()
  const [testId, setTestId] = useWorkspaceFilter('testId', '', params.get('testId') ?? undefined)
  const [testTitle, setTestTitle] = useWorkspaceFilter('title', { id: '', name: '' })
  const [cursor, setCursor] = useWorkspaceFilter('cursor:' + testId, '')
  const [query, setQuery] = useWorkspaceFilter('query', '')
  const [status, setStatus] = useWorkspaceFilter<'all' | JobState>('status', 'all')
  const [verdict, setVerdict] = useWorkspaceFilter<'all' | SubmissionVerdict>('verdict', 'all')
  const [exporting, setExporting] = useState(false)
  const [exportError, setExportError] = useState('')
  const [exportNotice, setExportNotice] = useState('')
  const csvDownload = useRef(createSingleFlightCsvDownload())
  const [batchCandidate, setBatchCandidate] = useState<TeacherSubmissionSummary | null>(null)
  const [batchReason, setBatchReason] = useState('')
  const [batchConfirmed, setBatchConfirmed] = useState(false)
  const [batchSubmitting, setBatchSubmitting] = useState(false)
  const [batchError, setBatchError] = useState('')
  const batchLock = useRef(false)
  const [activeBatch, setActiveBatch] = useState<{ testId: string; problemId: string; targetVersion: string; queued: number } | null>(null)
  const [batchProgress, setBatchProgress] = useState<TeacherProblemRejudgeProgress | null>(null)
  const [batchProgressError, setBatchProgressError] = useState('')
  const [batchComplete, setBatchComplete] = useState(false)
  const [batchPollRetry, setBatchPollRetry] = useState(0)
  const resource = useRemoteLoader(`${testId}|${cursor}`, loadTeacherSubmissions)
  const hasRows = resource.state.status === 'loaded' && resource.state.data.kind === 'submissions' && resource.state.data.items.length > 0
  const filtered = useMemo(() => (resource.state.status === 'loaded' && resource.state.data.kind === 'submissions' ? resource.state.data.items : []).filter((item) => {
    const normalized = query.trim().toLocaleLowerCase()
    return (!normalized || item.id.toLocaleLowerCase().includes(normalized) || item.student.toLocaleLowerCase().includes(normalized) || item.problemId.toLocaleLowerCase().includes(normalized))
      && (status === 'all' || item.status === status)
      && (verdict === 'all' || item.verdict === verdict)
  }), [resource.state, query, status, verdict])

  useEffect(() => {
    if (!activeBatch || batchComplete) return
    const controller = new AbortController()
    void pollTeacherProblemRejudgeProgress(activeBatch, setBatchProgress, { signal: controller.signal, minimumJobCount: activeBatch.queued }).then(() => {
      if (!controller.signal.aborted) setBatchComplete(true)
    }).catch((error: unknown) => {
      if (!controller.signal.aborted) setBatchProgressError(teacherProblemRejudgeErrorMessage(error))
    })
    return () => controller.abort()
  }, [activeBatch, batchComplete, batchPollRetry])

  async function exportResultsCsv() {
    if (!testId) return
    setExportError('')
    setExportNotice('')
    let started = false
    try {
      const result = await csvDownload.current(testId, () => { started = true; setExporting(true) })
      if (!result) return
      const url = URL.createObjectURL(result.blob)
      const link = document.createElement('a')
      link.href = url
      link.download = result.filename
      link.hidden = true
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
      setExportNotice('The results CSV download was requested.')
      notify('info', 'CSV download requested.')
    } catch (error) { notify('error', actionError);
      setExportError(teacherResultsCsvErrorMessage(error))
    } finally {
      if (started) setExporting(false)
    }
  }

  function openBatchConfirmation(item: TeacherSubmissionSummary) {
    setBatchCandidate(item)
    setBatchReason('')
    setBatchConfirmed(false)
    setBatchError('')
  }

  async function startBatchRejudge(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!batchCandidate || batchSubmitting || batchLock.current) return
    const reason = batchReason.trim()
    if (!reason || reason.length > 500) {
      setBatchError('Enter a reason between 1 and 500 characters.')
      return
    }
    if (!batchConfirmed) {
      setBatchError('Confirm that you want to start this problem-wide rejudge.')
      return
    }
    batchLock.current = true
    setBatchSubmitting(true)
    setBatchError('')
    try {
      const detailValue = await apiGet(`/teacher/submissions/${encodeURIComponent(batchCandidate.id)}`)
      const detail = parseTeacherSubmissionDetail(detailValue)
      if (detail.problemId !== batchCandidate.problemId) throw new ApiError('The selected submission no longer matches this problem.', 409, 'SCOPE_CHANGED')
      const receipt = await requestTeacherProblemRejudge(testId, batchCandidate.problemId, detail.publishedVersionId, reason)
      notify('info', 'Batch rejudge request accepted.')
      setBatchProgress(null)
      setBatchProgressError('')
      setBatchComplete(false)
      setActiveBatch(receipt)
      setBatchCandidate(null)
    } catch (error) { notify('error', actionError);
      setBatchError(teacherProblemRejudgeErrorMessage(error))
    } finally {
      batchLock.current = false
      setBatchSubmitting(false)
    }
  }

  return <div className="page-stack submissions-page">
    <PageHeading description="Filter attempts by verdict or execution status and review individual submissions." eyebrow="Teacher review" title="Submissions" />
    <Card className="submissions-card">
      {testId && <div className="assessment-meta">
        <strong>{testId === testTitle.id && testTitle.name || 'Selected assessment'}</strong>
        <Button type="button" variant="secondary" disabled={batchSubmitting || exporting} onClick={() => { setParams({}, { replace: true }); setTestId(''); setTestTitle({ id: '', name: '' }); setBatchCandidate(null); setActiveBatch(null); setExportNotice(''); setExportError('') }}>Choose another test</Button>
      </div>}
      {resource.state.status === 'loaded' && resource.state.data.kind === 'select-test' ? <label className="problem-bank-filter" htmlFor="submissions-test-select"><span>Select a test</span><select id="submissions-test-select" onChange={(event) => { setTestTitle({ id: event.currentTarget.value, name: event.currentTarget.selectedOptions[0].text }); setTestId(event.currentTarget.value); setCursor('') }} value=""><option value="">Choose one of your tests</option>{resource.state.data.tests.map((item) => <option key={item.id} value={item.id}>{item.title} · {item.status}</option>)}</select></label> : null}
      {resource.state.status === 'loading' ? <p aria-live="polite" className="teacher-integration-notice">Loading submissions…</p> : null}
      {resource.state.status === 'error' || resource.state.status === 'unavailable' ? <p className="admin-error-notice" role="alert">{resource.state.message}</p> : null}
      {resource.state.status === 'loaded' && resource.state.data.kind === 'submissions' ? <>
        <div className="submissions-filters">
          <label className="problem-bank-filter" htmlFor="submission-search"><span>Search ID</span><input id="submission-search" onChange={(event) => setQuery(event.currentTarget.value)} type="search" value={query} /></label>
          <label className="problem-bank-filter" htmlFor="submission-status-filter"><span>Execution status</span><select id="submission-status-filter" onChange={(event) => setStatus(event.currentTarget.value as typeof status)} value={status}><option value="all">All statuses</option>{jobStates.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
          <label className="problem-bank-filter" htmlFor="submission-verdict-filter"><span>Verdict</span><select id="submission-verdict-filter" onChange={(event) => setVerdict(event.currentTarget.value as typeof verdict)} value={verdict}><option value="all">All verdicts</option>{submissionVerdicts.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
          <Button disabled={exporting || !testId} onClick={() => void exportResultsCsv()} type="button" variant="secondary">{exporting ? 'Preparing CSV…' : 'Export results CSV'}</Button>
        </div>
        {exporting ? <p className="teacher-integration-notice" role="status">Requesting the owner-authorized results CSV…</p> : null}
        {exportNotice ? <p className="admin-success-notice" role="status">{exportNotice}</p> : null}
        {exportError ? <p className="admin-error-notice" role="alert">{exportError}</p> : null}
        {filtered.length ? <div aria-label="Teacher submissions" className="problem-table-scroll" role="region" tabIndex={0}><table className="problem-table submissions-table"><caption className="visually-hidden">Submissions for the selected assessment</caption><thead><tr><th scope="col">Submission</th><th scope="col">Student</th><th scope="col">Problem</th><th scope="col">Status</th><th scope="col">Verdict</th><th scope="col">Score</th><th scope="col">Grade</th><th scope="col"><span className="visually-hidden">Actions</span></th></tr></thead><tbody>{filtered.map((item) => <tr key={item.id}><th className="problem-table__title" scope="row"><code title={item.id}>{compactIdentifier(item.id)}</code></th><td><code title={item.student}>{compactIdentifier(item.student)}</code></td><td><code title={item.problemId}>{compactIdentifier(item.problemId)}</code></td><td>{item.status}</td><td><span className={`verdict-badge verdict-badge--${(item.verdict ?? 'unavailable').toLowerCase().replaceAll(' ', '-')}`}>{item.verdict ?? 'Not available'}</span></td><td>{item.score ?? '—'}</td><td>{item.gradeScore ?? '—'}</td><td><div className="submission-action-row"><Link className="text-link" to={`/teacher/submissions/${encodeURIComponent(item.id)}`}>Open</Link><button className="text-link submission-rejudge-action" disabled={batchSubmitting || Boolean(activeBatch && !batchComplete)} onClick={() => openBatchConfirmation(item)} type="button">Rejudge problem</button></div></td></tr>)}</tbody></table></div> : <div className="problem-bank-empty" role="status"><h3>{hasRows ? 'No matching submissions' : 'No submissions yet'}</h3><p>{hasRows ? 'No submissions match these filters.' : 'Submissions will appear here after students submit work.'}</p></div>}
        {batchCandidate ? <Card className="submission-actions-card"><div className="submission-section-heading"><h2>Confirm problem-wide rejudge</h2><p>This queues re-execution for eligible successful submissions for the selected problem in this test. The service selects eligible submissions and validates the published version and ownership.</p></div><form className="submission-override-placeholder" onSubmit={(event) => void startBatchRejudge(event)}><p className="form-field__message">Selected problem: <code>{batchCandidate.problemId}</code>. The published version will be taken from this submission’s server-returned assessment pin.</p><label htmlFor="problem-rejudge-reason">Reason (required, maximum 500 characters)<textarea id="problem-rejudge-reason" maxLength={500} onChange={(event) => setBatchReason(event.currentTarget.value)} rows={3} value={batchReason} /></label><label className="submission-rejudge-confirm"><input checked={batchConfirmed} onChange={(event) => setBatchConfirmed(event.currentTarget.checked)} type="checkbox" /> I confirm that the whole problem rejudge should be requested.</label><div className="submission-action-row"><Button disabled={batchSubmitting || !batchReason.trim() || !batchConfirmed} type="submit" variant="secondary">{batchSubmitting ? 'Requesting…' : 'Confirm and start rejudge'}</Button><Button disabled={batchSubmitting} onClick={() => setBatchCandidate(null)} type="button" variant="ghost">Cancel</Button></div>{batchError ? <p className="admin-error-notice" role="alert">{batchError}</p> : null}</form></Card> : null}
        {activeBatch ? <Card className="submission-actions-card"><div className="submission-section-heading"><h2>Problem rejudge progress</h2><p>Test <code>{activeBatch.testId}</code> · Problem <code>{activeBatch.problemId}</code> · Version <code>{activeBatch.targetVersion}</code></p></div><p className="teacher-integration-notice" role="status">The request was accepted. Newly queued jobs: {activeBatch.queued}.{activeBatch.queued === 0 ? ' No new jobs were inserted; matching jobs may already exist.' : ''}</p>{batchProgress ? <dl className="submission-detail-fields"><DetailCount label="Pending" value={batchProgress.counts.pending} /><DetailCount label="Leased" value={batchProgress.counts.leased} /><DetailCount label="Retry" value={batchProgress.counts.retry} /><DetailCount label="Succeeded" value={batchProgress.counts.succeeded} /><DetailCount label="Exhausted" value={batchProgress.counts.exhausted} /></dl> : null}{batchProgressError ? <><p className="admin-error-notice" role="alert">Could not load rejudge progress: {batchProgressError}</p><Button disabled={batchSubmitting} onClick={() => { setBatchProgressError(''); setBatchComplete(false); setBatchPollRetry((value) => value + 1) }} type="button" variant="secondary">Retry status polling</Button></> : batchComplete ? <p className="admin-success-notice" role="status">All tracked rejudge jobs are in terminal states.</p> : <p className="teacher-integration-notice" role="status">Checking rejudge progress…</p>}</Card> : null}
        {resource.state.data.nextCursor ? <button className="ui-button ui-button--secondary" onClick={() => setCursor(resource.state.status === 'loaded' && resource.state.data.kind === 'submissions' ? resource.state.data.nextCursor ?? '' : '')} type="button">Next page</button> : null}
      </> : null}
    </Card>
  </div>
}

function DetailCount({ label, value }: { label: string; value: number }) {
  return <div className="submission-detail-field"><dt>{label}</dt><dd>{value}</dd></div>
}
