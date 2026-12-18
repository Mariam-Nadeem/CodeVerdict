import type { TeacherAiInputDecision, TeacherAiInputProposal } from '../../api/teacherAuthoring.ts'

export function applyTeacherAiInputDecision(
  proposals: TeacherAiInputProposal[],
  proposalId: string,
  decision: TeacherAiInputDecision,
): TeacherAiInputProposal[] {
  let found = false
  const updated = proposals.map((proposal) => {
    if (proposal.id !== proposalId) return proposal
    found = true
    if (proposal.decision !== null) throw new Error('This suggestion already has a recorded decision.')
    return { ...proposal, decision }
  })
  if (!found) throw new Error('This suggestion is no longer available.')
  return updated
}

export function allTeacherAiInputsRejected(proposals: TeacherAiInputProposal[]): boolean {
  return proposals.length > 0 && proposals.every((proposal) => proposal.decision === 'reject')
}

export function allTeacherAiInputsReviewed(proposals: TeacherAiInputProposal[]): boolean {
  return proposals.length > 0 && proposals.every((proposal) => proposal.decision !== null)
}
