import { policy } from '../admin/settings.ts';
import type { PrismaClient } from '../generated/prisma/client.ts';
import { open } from '../seal.ts';
import { check } from '../staff.ts';
import { snapshot, load } from '../problems/store.ts';
import { testCase } from '../problems/content.ts';
import { enqueue } from './jobs.ts';
import { referenceCheck } from './reference.ts';
import type { Runner, ReferenceCheck } from './judge.ts';

export async function deriveExpected(
  runner: Runner,
  verified: ReferenceCheck,
  input: string,
  signal: AbortSignal,
) {
  const { language, source, limits } = verified;
  const run = () =>
    runner.execute({ language, source, limits, stdin: input }, signal);
  let o = await run();
  for (let retry = 1; retry <= 2 && o.reason === 'fault'; retry++) {
    signal.throwIfAborted();
    await new Promise((resolve) => setTimeout(resolve, retry * 1000));
    o = await run();
  }
  check(
    o.reason === 'exit' &&
      o.exitCode === 0 &&
      Buffer.byteLength(o.stdout) <= 65536,
    'REFERENCE_FAILED_' + o.reason,
    409,
  );
  return o.stdout;
}

// Wait for a decision on every proposal. One immutable revision per reviewed batch.
export async function applyReviewed(
  db: PrismaClient,
  key: Buffer,
  runner: Runner,
  signal: AbortSignal,
) {
  if (!(await policy(db)).aiEnabled) return false;
  const [batch] = await db.$queryRaw<
    {
      id: string;
      bank: string;
      version: string;
      owner: string;
      number: number;
      reference: string;
    }[]
  >`
    SELECT w.id,v.bank,w.version,p.owner,v.number,r.id AS reference
    FROM ai_work w JOIN problem_version v ON v.id=w.version
    JOIN problem p ON p.id=v.bank AND p.rev=v.number
    JOIN reference_solution r ON r.version=v.id
    JOIN execution_job j ON j.version=v.id AND j.logical_key=r.id
    WHERE p.archived_at IS NULL AND j.kind='reference' AND j.verdict='Accepted' AND j.state='succeeded'
    AND w.attempt IS NULL AND NOT EXISTS(SELECT FROM ai_input i WHERE i.work=w.id AND i.decision IS NULL)
    AND EXISTS(SELECT FROM ai_input i WHERE i.work=w.id AND i.decision IN ('public','hidden'))
    AND w.due<=clock_timestamp() AND w.fence<6 ORDER BY w.due,w.id LIMIT 1`;
  if (!batch) return false;
  const { id, bank, version, owner, number } = batch;
  const claimed =
    await db.$executeRaw`UPDATE ai_work SET fence=fence+1,due=clock_timestamp()+interval '15 minutes' WHERE id=${id}::uuid AND due<=clock_timestamp() AND fence<6`;
  if (!claimed) return false;
  const verified = await referenceCheck(db, key, {
    kind: 'reference',
    version,
    logical_key: batch.reference,
  });
  const proposals = await db.ai_input.findMany({
    where: {
      work: id,
      reviewer: owner,
      decision: { in: ['public', 'hidden'] },
    },
    orderBy: { id: 'asc' },
  });
  check(proposals.length);
  const additions: ReturnType<typeof testCase>[] = [];
  for (const proposal of proposals) {
    const input = open<string>(key, proposal.id + 'input', proposal.sealed);
    check(!verified.cases.some((c) => c.input === input));
    const expected = await deriveExpected(runner, verified, input, signal);
    additions.push(
      testCase({ input, expected, visibility: proposal.decision, weight: 1 }),
    );
  }
  await db.$transaction(async (tx) => {
    const moved = await tx.problem.updateMany({
      where: { id: bank, owner, rev: number, archived_at: null },
      data: { rev: { increment: 1 } },
    });
    check(moved.count === 1, 'STALE', 409);
    const { draft } = await load(tx, key, bank, number);
    draft.cases.push(...additions);
    const saved = await snapshot(tx, key, owner, bank, number + 1, draft);
    const next = await tx.problem_version.findUniqueOrThrow({
      where: { bank_number: { bank, number: number + 1 } },
    });
    await enqueue(tx, 'reference', saved.referenceId!, next.id);
  });
  return true;
}
