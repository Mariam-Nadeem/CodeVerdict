import type { Tx } from '../auth/store.ts';
import { check } from '../staff.ts';
import { queueAssessment } from '../ai/work.ts';
import { points } from '../exams/scoring.ts';
import { finish, type Lease } from './jobs.ts';
import { studentSummary, type Verdict } from './judge.ts';

// Trusted runner adapter only. A failed lease or enqueue rolls back the entire transaction.
export async function finalizeSubmission(
  tx: Tx,
  key: Buffer,
  lease: Lease,
  outcomes: readonly { id: string; verdict: Verdict | null }[],
) {
  check(lease.kind === 'submit');
  const row = await tx.submission.findUniqueOrThrow({
    where: { id: lease.logical_key },
    include: { task: { include: { test: true } } },
  });
  check(
    row.job_id === lease.id &&
      row.task.pin === lease.version &&
      !row.task.test.released_at,
  );
  const v = await tx.problem_version.findUniqueOrThrow({
    where: { id: lease.version },
    include: {
      cases: {
        orderBy: { ordinal: 'asc' },
        select: { id: true, visibility: true, weight: true },
      },
    },
  });
  const mode = row.task.test.scoring;
  check(mode === 'partial' || mode === 'allOrNothing');
  check(v.cases.length === outcomes.length);
  const cases = v.cases.map(({ id, visibility, weight }, i) => {
    const outcome = outcomes[i];
    check(
      outcome?.id === id &&
        (visibility === 'public' || visibility === 'hidden'),
    );
    return {
      visibility: visibility as 'public' | 'hidden',
      weight,
      verdict: outcome.verdict,
    };
  });
  const { verdict } = studentSummary(cases);
  const state = await finish(tx, lease, verdict);
  if (state === 'succeeded') {
    const { execution } = points(cases, mode, v.count_public, 100, 0, null);
    await queueAssessment(tx, key, row.id, cases, execution);
  }
  return state;
}
