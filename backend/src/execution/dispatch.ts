import type { Tx } from '../auth/store.ts';
import { reconcile, type Kind, type Ticket } from './jobs.ts';

export interface ExecutionQueue {
  add(
    name: 'execute',
    data: { id: string },
    options: {
      jobId: string;
      removeOnComplete: true;
      removeOnFail: true;
      attempts: 1;
    },
  ): Promise<unknown>;
}
export function ticket(kind: Kind, data: unknown): Ticket {
  if (
    typeof data !== 'object' ||
    !data ||
    Object.keys(data).length !== 1 ||
    !Object.hasOwn(data, 'id') ||
    !('id' in data) ||
    typeof data.id !== 'string' ||
    !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(data.id)
  )
    throw new Error('Invalid execution ticket');
  return { kind, id: data.id };
}
// Redis transports opaque IDs. Only PostgreSQL may consume a retry.
export async function dispatch(db: Tx, queues: Record<Kind, ExecutionQueue>) {
  const batch = await reconcile(db);
  const result = await Promise.allSettled(
    batch.map(async ({ kind, id }) => {
      await queues[kind].add(
        'execute',
        { id },
        { jobId: id, removeOnComplete: true, removeOnFail: true, attempts: 1 },
      );
    }),
  );
  return {
    due: batch.length,
    failed: result.filter((r) => r.status === 'rejected').length,
  };
}
