import { setTimeout as pause } from 'node:timers/promises';
import { createDatabase, checkConnection } from './db/client.ts';
import { configured, processOne } from './ai/work.ts';
import { expireOne } from './exams/admission.ts';
import { readKey } from './seal.ts';
const key = readKey(process.env.CASE_KEY),
  mail = readKey(process.env.MAIL_KEY);
if (!key || !mail || key.equals(mail))
  throw new Error('Worker configuration invalid');
const service = configured(process.env);
const test = process.env.NODE_ENV === 'test';
const db = createDatabase(test);
let stopping = false;
for (const signal of ['SIGINT', 'SIGTERM'])
  process.on(signal, () => {
    stopping = true;
  });
async function loop(work: () => Promise<boolean>) {
  while (!stopping) {
    try {
      if (await work()) continue;
    } catch {
      console.error('Background job unavailable.');
    }
    await pause(1000);
  }
}
try {
  await checkConnection(db, test);
  await Promise.all([
    loop(() => db.$transaction((tx) => expireOne(tx, mail))),
    loop(() => processOne(db, key, service)),
  ]);
} finally {
  await db.$disconnect();
}
