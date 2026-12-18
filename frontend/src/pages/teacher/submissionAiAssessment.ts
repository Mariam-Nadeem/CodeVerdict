import type { TeacherSubmissionDetail } from '../../api/teacherReview.ts'

export type AiAssessmentDetail = { label: string; value: string | number }
export type AiAssessmentPresentation =
  | { kind: 'pending'; message: string }
  | {
    kind: 'record'
    statusMessage: string | null
    mockNotice: string | null
    teacherReviewMessage: string
    details: AiAssessmentDetail[]
    issues: string[]
  }

export function presentTeacherAiAssessment(ai: TeacherSubmissionDetail['ai']): AiAssessmentPresentation {
  if (ai === null) return { kind: 'pending', message: 'AI assessment is pending or no result has been returned yet.' }

  const details: AiAssessmentDetail[] = []
  if (ai.assessment?.trim()) details.push({ label: 'Assessment', value: ai.assessment })
  if (ai.score !== null) details.push({ label: 'AI score', value: ai.score })
  if (ai.confidence !== null) details.push({ label: 'Confidence', value: ai.confidence })
  if (ai.reasoning?.trim()) details.push({ label: 'Reasoning', value: ai.reasoning })
  if (ai.quality?.trim()) details.push({ label: 'Code quality', value: ai.quality })
  if (ai.time?.trim()) details.push({ label: 'Time complexity', value: ai.time })
  if (ai.space?.trim()) details.push({ label: 'Space complexity', value: ai.space })

  const statusMessage = ai.state === 'disabled'
    ? 'AI assessment is disabled for this submission.'
    : ai.state === 'unavailable'
      ? 'The AI assessment could not be completed.'
      : null

  return {
    kind: 'record',
    statusMessage,
    mockNotice: ai.mock ? `MOCK AI RESULT${ai.model?.trim() ? ` · ${ai.model}` : ''}` : null,
    teacherReviewMessage: ai.review ? 'Teacher review flagged' : 'Teacher review not flagged',
    details,
    issues: ai.issues,
  }
}
