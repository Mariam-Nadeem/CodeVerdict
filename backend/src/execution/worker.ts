import type { PrismaClient } from '../generated/prisma/client.ts';
import { ticket } from './dispatch.ts';
import { claim, heartbeat, finish, type Kind, type Lease } from './jobs.ts';
import { verifyReference, type Runner } from './judge.ts';
import { referenceCheck } from './reference.ts';

export async function processReference(
  db: PrismaClient,
  key: Buffer,
  runner: Runner,
  data: unknown,
  shutdown: AbortSignal,
) {
  return processTicket(
    db,
    'reference',
    data,
    shutdown,
    async (lease, signal) => {
      const check = await referenceCheck(db, key, lease);
      const { results, passed } = await verifyReference(runner, check, signal);
      if (passed) return 'Accepted';
      if (results.some((r) => r.verdict === 'Internal Error'))
        return 'Internal Error';
      return (
        results.find((r) => r.verdict !== 'Accepted')?.verdict ??
        'Internal Error'
      );
    },
  );
}

type Execute = (
  lease: Lease,
  signal: AbortSignal,
) => Promise<Parameters<typeof finish>[2]>;
export async function processTicket(
  db: PrismaClient,
  kind: Kind,
  data: unknown,
  shutdown: AbortSignal,
  execute: Execute,
  commit?: (lease: Lease) => Promise<string>,
) {
  shutdown.throwIfAborted();
  const lease = await claim(db, ticket(kind, data));
  if (!lease) return 'ignored';
  const lost = new AbortController();
  const signal = AbortSignal.any([lost.signal, shutdown]);
  let pending: Promise<void> | undefined;
  const timer = setInterval(() => {
    if (pending || signal.aborted) return;
    pending = heartbeat(db, lease)
      .then(
        (ok) => {
          if (!ok) lost.abort();
        },
        () => lost.abort(),
      )
      .finally(() => {
        pending = undefined;
      });
  }, 15000);
  let verdict: Parameters<typeof finish>[2] = 'Internal Error';
  try {
    signal.throwIfAborted();
    verdict = await execute(lease, signal);
  } catch {
    // Never forward diagnostics or protected case data to queue storage.
    verdict = 'Internal Error';
  } finally {
    clearInterval(timer);
    await pending;
  }
  if (lost.signal.aborted) return 'lost';
  if (commit && !shutdown.aborted && verdict !== 'Internal Error')
    return commit(lease);
  return finish(db, lease, shutdown.aborted ? 'Internal Error' : verdict);
}
