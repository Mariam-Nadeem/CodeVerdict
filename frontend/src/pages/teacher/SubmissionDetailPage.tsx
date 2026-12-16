import { Link, useParams } from 'react-router-dom'
import { PageHeading } from '../../components/common/PageHeading'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'

const detailFields = [
  'Student and problem',
  'Submission status and language',
  'Execution verdict and aggregate results',
  'AI assessment and its availability state',
  'Combined outcome and scoring breakdown',
  'Review flags, teacher feedback and history',
] as const

export function SubmissionDetailPage() {
  const { submissionId } = useParams<{ submissionId: string }>()

  return (
    <div className="page-stack submission-detail-page">
      <PageHeading
        actions={<Link className="ui-button ui-button--secondary" to="/teacher/submissions">Back to Submissions</Link>}
        description="Staff submission information and available review controls."
        eyebrow="Teacher review"
        title="Submission detail"
      />

      <div className="submission-detail-id"><span>Submission ID</span><code>{submissionId ?? 'Unavailable'}</code></div>

      <div className="submission-integration-notice" role="status">
        Submission details require an authorized backend response. No student, verdict, score, AI result or review state is fabricated here.
      </div>

      <Card className="submission-detail-card">
        <div className="submission-section-heading"><h2>Submission overview</h2><p>Fields supported by the staff detail contract.</p></div>
        <dl className="submission-detail-fields">
          {detailFields.map((field) => (
            <div className="submission-detail-field" key={field}>
              <dt>{field}</dt>
              <dd>Unavailable until staff-authorized backend integration.</dd>
            </div>
          ))}
        </dl>
      </Card>

      <Card className="submission-detail-card">
        <div className="submission-section-heading"><h2>Student source</h2><p>Submitted source is available to authorized staff after integration.</p></div>
        <pre className="submission-source-empty"><code>Submission source is not loaded.</code></pre>
      </Card>

      <Card className="submission-detail-card">
        <div className="submission-section-heading"><h2>Evaluation information</h2><p>Only safe, staff-authorized fields will be rendered when connected.</p></div>
        <div className="submission-private-boundary">
          Hidden test inputs and expected outputs are not displayed on this page. Per-case evaluation details are omitted from this frontend view.
        </div>
        <p className="submission-data-pending">Execution, AI assessment, combined outcome, scoring breakdown and review history will appear only from the authorized staff API response. Q5–Q7 remain unresolved; no combined-grade or override behavior is inferred.</p>
      </Card>

      <Card className="submission-detail-card submission-actions-card">
        <div className="submission-section-heading"><h2>Teacher actions</h2><p>Actions remain unavailable until the backend and approved decision details are connected.</p></div>
        <div className="submission-action-row">
          <Button disabled title="Requires a verified target version and backend integration" type="button" variant="secondary">Rejudge submission — unavailable</Button>
          <Button disabled title="Requires a verified problem version and backend integration" type="button" variant="secondary">Rejudge problem — unavailable</Button>
        </div>
        <fieldset className="submission-override-placeholder" disabled>
          <legend>Score override and feedback</legend>
          <label htmlFor="submission-score-override">Override score</label>
          <input id="submission-score-override" type="number" />
          <label htmlFor="submission-override-reason">Reason for override</label>
          <textarea id="submission-override-reason" rows={3} />
          <label htmlFor="submission-feedback">Teacher feedback</label>
          <textarea id="submission-feedback" rows={3} />
          <Button disabled type="button">Apply changes — unavailable</Button>
        </fieldset>
      </Card>
    </div>
  )
}
