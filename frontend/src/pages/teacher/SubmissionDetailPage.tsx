import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ApiError, apiPatch } from '../../api/client'
import { parseTeacherSubmissionDetail } from '../../api/teacherReview'
import { useRemoteResource } from '../../api/useRemoteResource'
import { PageHeading } from '../../components/common/PageHeading'
import { FormField } from '../../components/forms/FormField'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'

export function SubmissionDetailPage() {
  const { submissionId = '' } = useParams<{ submissionId: string }>()
  const resource = useRemoteResource(`/teacher/submissions/${encodeURIComponent(submissionId)}`, parseTeacherSubmissionDetail)
  const [score, setScore] = useState('')
  const [feedback, setFeedback] = useState('')
  const [reason, setReason] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const item = resource.state.status === 'loaded' ? resource.state.data : null

  async function saveGrade(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!item) return
    if (!reason.trim() || (!score.trim() && !feedback.trim())) {
      setMessage('Enter a reason and either a score or feedback before applying a grade change.')
      return
    }
    setSaving(true); setMessage('')
    try {
      const response = await apiPatch<{ version: number; score: number | null; feedback: string }>(`/teacher/submissions/${encodeURIComponent(item.id)}/grade`, {
        version: item.gradeRevision,
        ...(score.trim() ? { score: Number(score) } : {}),
        ...(feedback.trim() ? { feedback } : {}),
        reason,
      })
      if (typeof response.version !== 'number') throw new Error('The service returned an unsupported grade revision.')
      setMessage('The backend recorded the grade change.')
      setScore(''); setFeedback(''); setReason('')
      resource.refresh()
    } catch (error) { setMessage(error instanceof ApiError ? error.message : error instanceof Error ? error.message : 'The grade change failed.') }
    finally { setSaving(false) }
  }

  return <div className="page-stack submission-detail-page">
    <PageHeading actions={<Link className="ui-button ui-button--secondary" to="/teacher/submissions">Back to Submissions</Link>} description="Staff-authorized submission data and supported review actions." eyebrow="Teacher review" title="Submission detail" />
    <div className="submission-detail-id"><span>Submission ID</span><code>{submissionId || 'Unavailable'}</code></div>
    {resource.state.status === 'loading' ? <p aria-live="polite" className="submission-integration-notice">Loading staff-authorized submission details…</p> : null}
    {resource.state.status === 'error' || resource.state.status === 'unavailable' ? <p className="admin-error-notice" role="alert">{resource.state.message}</p> : null}
    {item ? <>
      <Card className="submission-detail-card"><div className="submission-section-heading"><h2>Submission overview</h2><p>Only fields returned to the owning Teacher are displayed.</p></div><dl className="submission-detail-fields">
        <DetailField label="Student ID" value={item.student} /><DetailField label="Problem ID" value={item.problemId} /><DetailField label="Language" value={item.language} /><DetailField label="Submitted" value={<time dateTime={item.submittedAt}>{item.submittedAt}</time>} /><DetailField label="Execution state" value={item.state} /><DetailField label="Execution verdict" value={item.verdict ?? 'Unavailable'} /><DetailField label="Execution score" value={item.score ?? 'Unavailable'} /><DetailField label="Latest grade revision" value={item.gradeRevision} /><DetailField label="Latest grade score" value={item.gradeScore ?? 'No override returned'} /><DetailField label="Teacher feedback" value={item.feedback || 'No feedback returned'} />
      </dl></Card>
      <Card className="submission-detail-card"><div className="submission-section-heading"><h2>Student source</h2><p>Source returned by the staff-authorized submission API.</p></div><pre className="submission-source-empty"><code>{item.source}</code></pre></Card>
      <Card className="submission-detail-card"><div className="submission-section-heading"><h2>Evaluation information</h2><p>Hidden case inputs, expected outputs, per-case data, and raw AI material are omitted.</p></div><div className="submission-private-boundary">The backend response may include internal AI material; this page deliberately discards it. Only the execution state and verdict above are rendered.</div></Card>
      <Card className="submission-detail-card submission-actions-card"><div className="submission-section-heading"><h2>Teacher actions</h2><p>Grade changes are versioned and validated by the backend. The backend validates any score against the problem marks.</p></div>
        <Button disabled title="Execution service currently returns EXECUTION_UNAVAILABLE" type="button" variant="secondary">Rejudge — execution unavailable</Button>
        <form className="submission-override-placeholder" onSubmit={saveGrade}>
          <FormField id="submission-score-override" label="Score (optional)" hint="The server validates the score against the problem's marks."><input id="submission-score-override" min="0" onChange={(event) => setScore(event.currentTarget.value)} step="any" type="number" value={score} /></FormField>
          <FormField id="submission-feedback" label="Teacher feedback"><textarea id="submission-feedback" onChange={(event) => setFeedback(event.currentTarget.value)} rows={4} value={feedback} /></FormField>
          <FormField id="submission-override-reason" label="Reason for grade change"><textarea id="submission-override-reason" onChange={(event) => setReason(event.currentTarget.value)} required rows={3} value={reason} /></FormField>
          <Button disabled={saving || item.state !== 'succeeded'} type="submit">{saving ? 'Applying…' : 'Record grade change'}</Button>
          {item.state !== 'succeeded' ? <p className="form-field__message">Grade updates are enabled after backend execution succeeds.</p> : null}
          {message ? <p className={message.toLowerCase().includes('failed') || message.includes('Enter a reason') ? 'admin-error-notice' : 'form-field__message'} role="status">{message}</p> : null}
        </form>
      </Card>
    </> : null}
  </div>
}

function DetailField({ label, value }: { label: string; value: ReactNode }) {
  return <div className="submission-detail-field"><dt>{label}</dt><dd>{value}</dd></div>
}
