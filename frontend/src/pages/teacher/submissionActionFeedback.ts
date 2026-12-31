export function isTerminalRejudgeState(state: string | null | undefined) {
  return state === 'succeeded' || state === 'exhausted' || state === 'failed'
}

export function rejudgeStatusMessage(state: string | null | undefined, verdict: string | null | undefined, score: number | null | undefined) {
  if (state === 'succeeded') return `Rejudge completed${verdict ? ` with verdict ${verdict}` : ''}${score === null || score === undefined ? '' : ` and score ${score}`}.`
  if (state === 'exhausted' || state === 'failed') return 'Rejudge could not complete. Review the submission and retry if appropriate.'
  if (state === 'leased') return 'Rejudge is being processed now. This page will update when it completes.'
  if (state === 'retry') return 'Rejudge will retry automatically. This page will update when it completes.'
  if (state === 'pending') return 'Rejudge is queued. This page will update when processing begins.'
  return 'Rejudge request accepted. Checking its progress…'
}
