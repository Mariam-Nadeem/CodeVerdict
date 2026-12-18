import { Queue, Worker, QueueEvents } from 'bullmq';
import { randomUUID } from 'node:crypto';
import assert from 'node:assert/strict';
const connection = { host: 'redis', port: 6379 },
  name = 'probe-' + randomUUID();
const q = new Queue(name, { connection }),
  events = new QueueEvents(name, { connection });
const id = randomUUID();
const worker = new Worker(
  name,
  async (job) => {
    assert.deepEqual(job.data, { id });
    return job.id;
  },
  { connection },
);
try {
  await events.waitUntilReady();
  const job = await q.add(
    'probe',
    { id },
    { jobId: id, removeOnComplete: true, removeOnFail: true },
  );
  assert.equal(await job.waitUntilFinished(events, 10000), id);
  console.log('BullMQ ID round trip passed');
} finally {
  await worker.close();
  await events.close();
  await q.obliterate();
  await q.close();
}
