import { countdown, urgency } from '../../utils/display'

export function AssessmentClock({ seconds, title }: { seconds: number | null; title: string }) {
  if (seconds === null) return null
  return <div className="assessment-clock" data-level={urgency(seconds)}>
    <span>{title}</span>
    <b role="status">{seconds === 0 ? 'Time is up' : seconds <= 60 ? 'Final minute' : seconds <= 300 ? '5 minutes or less' : 'Time left'}</b>
    <strong role="timer">{countdown(seconds)}</strong>
  </div>
}
