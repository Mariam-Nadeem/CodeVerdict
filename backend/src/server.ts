import { once } from 'node:events';
import { createServer } from 'node:http';
import { createApp } from './app.ts';
import { readPort } from './config/env.ts';
import { checkConnection, createDatabase } from './db/client.ts';

import { runtimeLimits } from './config/database.ts';
import { startup } from './db/lifecycle.ts';
const controller = new AbortController();
let shutdownMs = 10000;
let app: ReturnType<typeof createApp>;
let ready = false;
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
    await database?.$disconnect();
  } catch {
    console.error('CodeVerdict shutdown failed.');
    process.exitCode = 1;
  }
}

try {
  const port = readPort(process.env.PORT);
  server.listen(port, '127.0.0.1');
  await once(server, 'listening');
  const limits = runtimeLimits(process.env);
  shutdownMs = limits.SHUTDOWN_TIMEOUT_MS;
  const test = process.env.NODE_ENV === 'test';
  const client = createDatabase(test);
  database = client;
  app = createApp({
    db: client,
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
  ready = true;
  console.log(`CodeVerdict listening on http://127.0.0.1:${port}`);
} catch {
  if (!stopping) {
    console.error('CodeVerdict failed to start.');
    process.exitCode = 1;
  }
  await shutdown();
}
