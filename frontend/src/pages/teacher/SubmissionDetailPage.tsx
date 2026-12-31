import { formatDate } from '../../utils/display'
import { actionError, useNotice } from '../../components/common/useNotice'
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { useParams } from 'react-router-dom'
import { ApiError, apiPatch } from '../../api/client'
import { parseTeacherSubmissionDetail } from '../../api/teacherReview'
import { requestTeacherRejudge } from '../../api/teacherAuthoring'
import { useRemoteResource } from '../../api/useRemoteResource'
import { PageHeading } from '../../components/common/PageHeading'
import { FormField } from '../../components/forms/FormField'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { presentTeacherAiAssessment } from './submissionAiAssessment'
import { isTerminalRejudgeState, rejudgeStatusMessage } from './submissionActionFeedback'

export function SubmissionDetailPage() {
  const notify = useNotice()
  const { submissionId = '' } = useParams<{ submissionId: string }>()
  const resource = useRemoteResource(`/teacher/submissions/${encodeURIComponent(submissionId)}`, parseTeacherSubmissionDetail)
  const [score, setScore] = useState('')
  const [feedback, setFeedback] = useState('')
  const [reason, setReason] = useState('')
  const [rejudgeReason, setRejudgeReason] = useState('')
  const [saving, setSaving] = useState(false)
  const [gradeMessage, setGradeMessage] = useState('')
  const [rejudgeMessage, setRejudgeMessage] = useState('')
  const [rejudging, setRejudging] = useState(false)
  const [trackingRejudge, setTrackingRejudge] = useState(false)
  const rejudgeStartedAt = useRef<number | null>(null)
  const item = resource.state.status === 'loaded' ? resource.state.data : null
  const aiAssessment = item ? presentTeacherAiAssessment(item.ai) : null
  const refreshResource = resource.refresh

  useEffect(() => {
    if (!trackingRejudge) return
    const startedAt = rejudgeStartedAt.current ?? Date.now()
    rejudgeStartedAt.current = startedAt
    const state = item?.rejudge?.state
    if (state && isTerminalRejudgeState(state)) {
      const timer = window.setTimeout(() => {
        setTrackingRejudge(false)
        setRejudgeMessage(rejudgeStatusMessage(state, item.rejudge?.verdict, item.score))
      }, 0)
      return () => window.clearTimeout(timer)
    }
    if (Date.now() - startedAt >= 120_000) {
      setTrackingRejudge(false)
      setRejudgeMessage('Rejudge status is taking longer than expected. Refresh this page before retrying.')
      return
    }
    const timer = window.setTimeout(() => refreshResource(), 1200)
    return () => window.clearTimeout(timer)
  }, [item, refreshResource, trackingRejudge])

  async function saveGrade(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!item) return
    if (!reason.trim() || (!score.trim() && !feedback.trim())) {
      setGradeMessage('Enter a reason and either a score or feedback before applying a grade change.')
      return
    }
    setSaving(true); setGradeMessage('')
    try {
      const response = await apiPatch<{ version: number; score: number | null; feedback: string }>(`/teacher/submissions/${encodeURIComponent(item.id)}/grade`, {
        version: item.gradeRevision,
        ...(score.trim() ? { score: Number(score) } : {}),
        ...(feedback.trim() ? { feedback } : {}),
        reason,
      })
      if (typeof response.version !== 'number') throw new Error('The service returned an unsupported grade revision.')
      setGradeMessage('Grade change recorded. The updated score and feedback are shown below.')
      notify('success', 'Grade change recorded.')
      setScore(''); setFeedback(''); setReason('')
      resource.refresh()
    } catch (error) { notify('error', actionError); setGradeMessage(error instanceof ApiError ? error.message : error instanceof Error ? error.message : 'The grade change failed. Review the fields and try again.') }
    finally { setSaving(false) }
  }

  async function requestRejudge(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!item || rejudging) return
    if (!rejudgeReason.trim()) { setRejudgeMessage('Enter a reason before requesting a rejudge.'); return }
    setRejudging(true); setRejudgeMessage('')
    try {
      await requestTeacherRejudge(item.id, { reason: rejudgeReason, targetVersion: item.publishedVersionId })
      setRejudgeMessage('Rejudge request accepted and queued. Checking progress…')
      notify('info', 'Rejudge queued.')
      rejudgeStartedAt.current = Date.now()
      setTrackingRejudge(true)
      resource.refresh()
    } catch (error) { notify('error', actionError); setRejudgeMessage(error instanceof ApiError ? error.message : error instanceof Error ? error.message : 'The rejudge request could not be completed. Review the reason and try again.') }
    finally { setRejudging(false) }
  }

  return <div className="page-stack submission-detail-page">
    <PageHeading description="Review the submitted code, evaluation and grading history." eyebrow="Teacher review" title="Submission detail" />
    <div className="submission-detail-id"><span>Submission ID</span><code>{submissionId || 'Unavailable'}</code></div>
    {resource.state.status === 'loading' ? <p aria-live="polite" className="submission-integration-notice">Loading submission details…</p> : null}
    {resource.state.status === 'error' || resource.state.status === 'unavailable' ? <p className="admin-error-notice" role="alert">{resource.state.message}</p> : null}
    {item ? <>
      <Card className="submission-detail-card"><div className="submission-section-heading"><h2>Submission overview</h2><p>Only fields returned to the owning Teacher are displayed.</p></div><dl className="submission-detail-fields">
        <DetailField label="Student ID" value={item.student} /><DetailField label="Problem ID" value={item.problemId} /><DetailField label="Language" value={item.language} /><DetailField label="Submitted" value={<time dateTime={item.submittedAt}>{formatDate(item.submittedAt)}</time>} /><DetailField label="Execution state" value={item.state} /><DetailField label="Execution verdict" value={item.verdict ?? 'Unavailable'} /><DetailField label="Execution score" value={item.score ?? 'Unavailable'} /><DetailField label="Latest grade revision" value={item.gradeRevision} /><DetailField label="Latest grade score" value={item.gradeScore ?? 'No override returned'} /><DetailField label="Teacher feedback" value={item.feedback || 'No feedback returned'} />
      </dl></Card>
      <Card className="submission-detail-card"><div className="submission-section-heading"><h2>Student source</h2><p>Source returned by the staff-authorized submission API.</p></div><pre className="submission-source-empty"><code>{item.source}</code></pre></Card>
      <Card className="submission-detail-card"><div className="submission-section-heading"><h2>Evaluation information</h2><p>Hidden case inputs, expected outputs and per-case data are omitted.</p></div><div className="submission-private-boundary">Students see feedback only after release. No hidden test contents or reference source are rendered in this review.</div></Card>
      {aiAssessment ? <Card className="submission-detail-card"><div className="submission-section-heading"><h2>AI assessment</h2><p>Review the automated assessment before deciding on a grade.</p></div>
        {aiAssessment.kind === 'pending' ? <p className="submission-data-pending" role="status">{aiAssessment.message}</p> : <>
          {aiAssessment.mockNotice ? <div className="submission-private-boundary" role="note"><strong>{aiAssessment.mockNotice}</strong></div> : null}
          {aiAssessment.statusMessage ? <p className="teacher-integration-notice" role="status">{aiAssessment.statusMessage}</p> : null}
          <p className="teacher-integration-notice" role="status">{aiAssessment.teacherReviewMessage}</p>
          {aiAssessment.details.length ? <dl className="submission-detail-fields">{aiAssessment.details.map((detail) => <DetailField key={detail.label} label={detail.label} value={detail.value} />)}</dl> : null}
          {aiAssessment.issues.length ? <section><h3>Issues</h3><ul>{aiAssessment.issues.map((issue, index) => <li key={`${index}-${issue}`}>{issue}</li>)}</ul></section> : null}
        </>}
      </Card> : null}
      <Card className="submission-detail-card submission-actions-card"><div className="submission-section-heading"><h2>Teacher actions</h2><p>Each grade change is recorded. Scores must be within the problem marks.</p></div>
        <form aria-busy={rejudging || trackingRejudge} className="submission-override-placeholder" onSubmit={(event) => void requestRejudge(event)}><p className="form-field__message">Pinned published problem version: <code>{item.publishedVersionId}</code></p><FormField id="submission-rejudge-reason" label="Reason for rejudge"><textarea disabled={rejudging || trackingRejudge} onChange={(event) => setRejudgeReason(event.currentTarget.value)} rows={3} value={rejudgeReason} /></FormField><Button disabled={rejudging || trackingRejudge || item.state !== 'succeeded' || !rejudgeReason.trim()} type="submit">{rejudging || trackingRejudge ? <><span aria-hidden="true" className="auth-spinner" /> Requesting rejudge…</> : 'Request rejudge'}</Button>{rejudgeMessage ? <p className={rejudgeMessage.includes('could not') || rejudgeMessage.includes('taking longer') ? 'admin-error-notice' : 'form-field__message'} aria-live="polite" role="status">{rejudgeMessage}</p> : null}{item.rejudge ? <p className="form-field__message" role="status">Current status: {rejudgeStatusMessage(item.rejudge.state, item.rejudge.verdict, item.score)}</p> : null}</form>
        <form className="submission-override-placeholder" onSubmit={saveGrade}>
          <FormField id="submission-score-override" label="Score (optional)" hint="The server validates the score against the problem's marks."><input id="submission-score-override" min="0" onChange={(event) => setScore(event.currentTarget.value)} step="any" type="number" value={score} /></FormField>
          <FormField id="submission-feedback" label="Teacher feedback"><textarea id="submission-feedback" onChange={(event) => setFeedback(event.currentTarget.value)} rows={4} value={feedback} /></FormField>
          <FormField id="submission-override-reason" label="Reason for grade change"><textarea id="submission-override-reason" onChange={(event) => setReason(event.currentTarget.value)} required rows={3} value={reason} /></FormField>
          <Button disabled={saving || item.state !== 'succeeded'} type="submit">{saving ? <><span aria-hidden="true" className="auth-spinner" /> Applying…</> : 'Record grade change'}</Button>
          {item.state !== 'succeeded' ? <p className="form-field__message">Grade updates are enabled after execution succeeds.</p> : null}
          {gradeMessage ? <p className={gradeMessage.toLowerCase().includes('failed') || gradeMessage.includes('Enter a reason') ? 'admin-error-notice' : 'form-field__message'} aria-live="polite" role="status">{gradeMessage}</p> : null}
        </form>
      </Card>
    </> : null}
  </div>
}

function DetailField({ label, value }: { label: string; value: ReactNode }) {
  return <div className="submission-detail-field"><dt>{label}</dt><dd>{value}</dd></div>
}
