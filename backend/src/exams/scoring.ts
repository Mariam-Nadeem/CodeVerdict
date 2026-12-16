import { check } from '../staff.ts';
import type { Verdict } from '../execution/judge.ts';
type Case = {
  weight: number;
  visibility: 'public' | 'hidden';
  verdict: Verdict | null;
};
export function points(
  cases: Case[],
  mode: 'partial' | 'allOrNothing',
  countPublic: boolean,
  marks: number,
  aiPercent: number,
  aiScore: number | null,
) {
  check(
    Number.isFinite(marks) &&
      marks > 0 &&
      aiPercent >= 0 &&
      aiPercent <= 100 &&
      (aiScore === null || (aiScore >= 0 && aiScore <= 100)),
  );
  check(
    !cases.some((c) => c.verdict === 'Internal Error'),
    'PLATFORM_FAULT',
    409,
  );
  const eligible = cases.filter(
    (c) => countPublic || c.visibility === 'hidden',
  );
  check(eligible.every((c) => Number.isFinite(c.weight) && c.weight >= 0));
  const total = eligible.reduce((s, c) => s + c.weight, 0);
  check(total > 0 && Number.isFinite(total));
  const earned = eligible.reduce(
    (s, c) => s + (c.verdict === 'Accepted' ? c.weight : 0),
    0,
  );
  const fraction =
    mode === 'partial'
      ? earned / total
      : Number(eligible.every((c) => c.verdict === 'Accepted'));
  const execution = marks * fraction;
  return {
    execution,
    score:
      aiScore === null
        ? execution
        : (execution * (100 - aiPercent) +
            marks * (aiScore / 100) * aiPercent) /
          100,
  };
}
export type Attempt = {
  id: string;
  score: number;
  wrong: boolean;
  override: number | null;
  feedback: string;
};
// Input ordered by admission. Teacher override is final for that attempt.
export function selectGrade(
  rows: Attempt[],
  selection: string,
  penalty: number,
) {
  check(selection === 'best' || selection === 'last');
  check(Number.isFinite(penalty) && penalty >= 0);
  let wrong = 0,
    selected: { id: string; score: number; feedback: string } | undefined;
  for (const a of rows) {
    const score = a.override ?? Math.max(0, a.score - penalty * wrong);
    if (selection === 'last' || !selected || score >= selected.score)
      selected = { id: a.id, score, feedback: a.feedback };
    if (a.wrong) wrong++;
  }
  return selected;
}
