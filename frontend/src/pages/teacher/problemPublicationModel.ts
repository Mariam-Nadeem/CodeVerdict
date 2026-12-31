export type PublicationCoverage = {
  complete: boolean
  publicCount: number
  hiddenCount: number
  hasEdge: boolean
  hasMaxSize: boolean
  hasHiddenScoringCase: boolean
  hasPublicScoringCase: boolean
}

export type PublicationRequirementInput = {
  status: string
  referenceCurrent: boolean
  verificationCurrent: boolean
  accepted: boolean
  coverage: PublicationCoverage | null
  coverageConfirmed: boolean
  countPublic: boolean
}

export function publicationRequirements(input: PublicationRequirementInput): string[] {
  if (input.status !== 'draft') return []
  const messages: string[] = []
  if (!input.referenceCurrent) messages.push('Save a reference solution for the current problem version.')
  if (!input.verificationCurrent) messages.push('Verify the reference solution for the current problem version.')
  else if (!input.accepted) messages.push('Reference verification must finish with an Accepted verdict.')
  if (!input.coverage) messages.push('Case coverage is still loading.')
  else {
    if (!input.coverage.complete) messages.push('Load all case pages before publishing.')
    if (input.coverage.publicCount < 2) messages.push(`Add at least 2 public cases (currently ${input.coverage.publicCount}).`)
    if (input.coverage.hiddenCount < 8) messages.push(`Add at least 8 hidden cases (currently ${input.coverage.hiddenCount}).`)
    if (!input.coverage.hasEdge) messages.push('Mark at least one hidden case as an edge case.')
    if (!input.coverage.hasMaxSize) messages.push('Mark at least one hidden case as a maximum-size case.')
    if (!input.coverage.hasHiddenScoringCase && !(input.countPublic && input.coverage.hasPublicScoringCase)) messages.push('Include a scoring case (hidden, or public when public cases count toward scoring).')
  }
  if (!input.coverageConfirmed) messages.push('Confirm that hidden cases cover edge and maximum-size inputs.')
  return messages
}
