import { deliver } from './mail/outbox.ts';
import { smtp } from './mail/smtp.ts';
import { readKey } from './seal.ts';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { createApp } from './app.ts';
import { readPort } from './config/env.ts';
import { checkConnection, createDatabase } from './db/client.ts';

import { runtimeLimits } from './config/database.ts';
import { startup } from './db/lifecycle.ts';
import { diagnostics } from './execution/diagnostics.ts';
const controller = new AbortController();
let shutdownMs = 10000;
let app: ReturnType<typeof createApp>;
let ready = false;
let pending: Promise<void> | undefined;
let stopping = false;
let database: ReturnType<typeof createDatabase> | undefined;

// Reserve the port first. Never dispatch to Express before the probe succeeds.
const server = createServer((req, res) => {
  if (!ready) {
    res.writeHead(503, { Connection: 'close' }).end();
    return;
  }
  app(req, res);
});

async function shutdown() {
  if (stopping) return;
  stopping = true;
  ready = false;
  controller.abort();
  const deadline = setTimeout(() => process.exit(1), shutdownMs);
  deadline.unref();
  const drain = setTimeout(
    () => server.closeAllConnections(),
    Math.floor(shutdownMs * 0.75),
  );
  drain.unref();
  try {
    if (server.listening) {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
    clearTimeout(drain);
    await pending;
    await database?.$disconnect();
  } catch {
    console.error('CodeVerdict shutdown failed.');
    process.exitCode = 1;
  }
}

try {
  const port = readPort(process.env.PORT);
  const host =
    process.env.DB_CONNECTION_MODE === 'compose' ? '0.0.0.0' : '127.0.0.1';
  server.listen(port, host);
  await once(server, 'listening');
  const limits = runtimeLimits(process.env);
  shutdownMs = limits.SHUTDOWN_TIMEOUT_MS;
  const test = process.env.NODE_ENV === 'test';
  const client = createDatabase(test);
  database = client;
  const mailKey = readKey(process.env.MAIL_KEY),
    caseKey = readKey(process.env.CASE_KEY);
  if (
    (mailKey && caseKey?.equals(mailKey)) ||
    [mailKey, caseKey].some(
      (k) => k && k.toString('hex') === process.env.AUTH_MAC_KEY?.toLowerCase(),
    )
  )
    throw new Error();
  const send = mailKey ? smtp(process.env) : undefined;
  app = createApp({
    mailKey,
    caseKey,
    db: client,
    diagnostics: diagnostics(
      async () => {
        await client.$queryRaw`SELECT 1`;
      },
      limits.DB_HEALTH_TIMEOUT_MS,
      limits.DB_HEALTH_TTL_MS,
    ),
    key: process.env.AUTH_MAC_KEY ?? '',
    origin: process.env.AUTH_ORIGIN ?? '',
  });
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
  await startup(
    () => checkConnection(client, test),
    limits.DB_STARTUP_RETRY_MS,
    controller.signal,
  );
  if (stopping) throw new Error();
  if (send && mailKey) {
    const tick = async () => {
      try {
        await deliver(client, mailKey, process.env.AUTH_ORIGIN!, send);
      } catch {
        console.error('Mail processing unavailable.');
      }
    };
    const timer = setInterval(() => {
      if (!pending && !stopping)
        pending = tick().finally(() => {
          pending = undefined;
        });
    }, 1000);
    controller.signal.addEventListener('abort', () => clearInterval(timer));
  }
  ready = true;
  console.log(`CodeVerdict listening on http://${host}:${port}`);
} catch {
  if (!stopping) {
    console.error('CodeVerdict failed to start.');
    process.exitCode = 1;
  }
  await shutdown();
}
