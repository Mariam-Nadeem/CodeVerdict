import { Queue, Worker } from 'bullmq';
import type { PrismaClient } from '../generated/prisma/client.ts';
import { reconcile, type Kind } from './jobs.ts';
import { ticket } from './dispatch.ts';

// Start only for verified processors. Never claim another kind's job.
export function pool(
  db: PrismaClient,
  kind: Kind,
  concurrency: number,
  process: (data: { id: string }, shutdown: AbortSignal) => Promise<unknown>,
  onFault: () => void,
  connection = { host: 'redis', port: 6379 },
) {
  if (!Number.isInteger(concurrency) || concurrency < 1 || concurrency > 32)
    throw new RangeError();
  const name = 'cv-' + kind;
  const queue = new Queue(name, {
    connection: {
      ...connection,
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
    },
  });
  const stop = new AbortController();
  const worker = new Worker(
    name,
    async (job) => {
      if (job.name !== 'execute' || ticket(kind, job.data).id !== job.id)
        throw new Error('Invalid ticket');
      try {
        await process({ id: job.id }, stop.signal);
      } catch {
        throw new Error('Processor unavailable');
      }
    },
    { connection, concurrency },
  );
  queue.on('error', onFault);
  worker.on('error', onFault);
  worker.on('failed', onFault);
  let pending: Promise<void> | undefined;
  const sweep = () => {
    if (pending || stop.signal.aborted) return;
    pending = (async () => {
      const due = await reconcile(db, kind);
      for (const t of due) {
        if (stop.signal.aborted) break;
        await queue.add(
          'execute',
          { id: t.id },
          {
            jobId: t.id,
            removeOnComplete: true,
            removeOnFail: true,
            attempts: 1,
          },
        );
      }
    })()
      .catch(() => onFault())
      .finally(() => {
        pending = undefined;
      });
  };
  const interval = setInterval(sweep, 2000);
  sweep();
  const close = async () => {
    clearInterval(interval);
    stop.abort();
    await pending;
    try {
      await worker.close();
    } finally {
      await queue.close();
    }
  };
  return Object.assign(close, {
    ready: () => worker.isRunning() && !worker.isPaused(),
  });
}
