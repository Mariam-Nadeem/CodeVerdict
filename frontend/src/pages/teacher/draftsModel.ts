export type TeacherDraftSummary = {
  studentId: string
  problemId: string
  language: string
  savedAt: string
}

export function filterTeacherDrafts(drafts: TeacherDraftSummary[], query: string) {
  const normalizedQuery = query.trim().toLocaleLowerCase()
  if (!normalizedQuery) return drafts

  return drafts.filter((draft) =>
    draft.studentId.toLocaleLowerCase().includes(normalizedQuery)
    || draft.problemId.toLocaleLowerCase().includes(normalizedQuery),
  )
}
