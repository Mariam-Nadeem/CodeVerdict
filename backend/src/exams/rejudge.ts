import type { Tx } from '../auth/store.ts';
import { academic } from '../execution/gate.ts';
import { check, event } from '../staff.ts';

export async function queueRejudge(
  tx: Tx,
  owner: string,
  scope: { exam: string; bank: string },
  targetVersion: string,
  submission?: string,
) {
  const [exam] = await tx.$queryRaw<{ id: string }[]>`
    SELECT id FROM exam WHERE id=${scope.exam}::uuid AND owner=${owner}::uuid
    AND published_at IS NOT NULL AND released_at IS NULL FOR UPDATE`;
  check(exam, 'NOT_FOUND', 404);
  const task = await tx.exam_problem.findFirst({
    where: { exam_id: scope.exam, bank: scope.bank },
    select: { pin: true },
  });
  check(task, 'NOT_FOUND', 404);
  check(
    await tx.publication.count({
      where: {
        version: targetVersion,
        teacher: owner,
        coverage_confirmed: true,
        snapshot: { bank: scope.bank },
      },
    }),
    'NOT_FOUND',
    404,
  );
  check(academic(), 'EXECUTION_UNAVAILABLE', 503);
  const jobs = await tx.$queryRaw<{ id: string }[]>`
    INSERT INTO execution_job(kind,logical_key,version)
    SELECT 'rejudge',s.id,${targetVersion}::uuid
    FROM submission s JOIN execution_job original ON original.id=s.job_id
    WHERE s.exam_id=${scope.exam}::uuid AND s.bank=${scope.bank}::uuid
      AND original.state='succeeded'
      AND (${submission ?? null}::uuid IS NULL OR s.id=${submission ?? null}::uuid)
    ORDER BY s.id
    ON CONFLICT DO NOTHING RETURNING id`;
  if (jobs.length)
    await event(
      tx,
      owner,
      'rejudge',
      submission ?? scope.exam,
      submission ? 'submission' : 'exam',
    );
  return jobs.length;
}
