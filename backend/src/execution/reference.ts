import type { Tx } from '../auth/store.ts';
import { policy } from '../admin/settings.ts';
import { load } from '../problems/store.ts';
import type { Lease } from './jobs.ts';
import { limits, type ReferenceCheck } from './judge.ts';

// Only the trusted worker resolves protected content, after claiming the ticket.
export async function referenceCheck(
  tx: Tx,
  key: Buffer,
  lease: Pick<Lease, 'kind' | 'version' | 'logical_key'>,
): Promise<ReferenceCheck> {
  if (lease.kind !== 'reference') throw new Error('Unexpected task');
  const snapshot = await tx.problem_version.findUniqueOrThrow({
    where: { id: lease.version },
    select: { bank: true, number: true },
  });
  const { draft, ids, referenceId } = await load(
    tx,
    key,
    snapshot.bank,
    snapshot.number,
  );
  const current = await policy(tx);
  const language = draft.reference?.language;
  if (
    !draft.reference ||
    referenceId !== lease.logical_key ||
    (language !== 'cpp' &&
      language !== 'python' &&
      language !== 'javascript') ||
    !current.enabledLanguages.includes(language)
  )
    throw new Error('Reference unavailable');
  return {
    version: lease.version,
    source: draft.reference.source,
    language,
    comparison: draft.body.comparison,
    limits: limits(draft.body, {
      timeMs: current.maxTimeMs,
      memoryMiB: current.maxMemoryMiB,
    }),
    cases: draft.cases.map(({ input, expected, visibility }, i) => ({
      id: ids[i]!,
      input,
      expected,
      visibility,
    })),
  };
}
