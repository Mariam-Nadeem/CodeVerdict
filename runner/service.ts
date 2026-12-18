import { applyReviewed } from "../backend/src/execution/generate.ts";
import { setTimeout as pause } from "node:timers/promises";
import { createDatabase, checkConnection } from "../backend/src/db/client.ts";
import { academic } from "../backend/src/execution/gate.ts";
import { pool } from "../backend/src/execution/pool.ts";
import { processReference } from "../backend/src/execution/worker.ts";
import { processApplication } from "../backend/src/execution/application.ts";
import { readKey } from "../backend/src/seal.ts";
import {
  executionRedis,
  runnerKey,
} from "../backend/src/execution/diagnostics.ts";
import {
  cleanProjectSandboxes,
  dockerHealthy,
  dockerRunner,
} from "./docker.ts";
const key = readKey(process.env.CASE_KEY);
if (!academic() || !key) throw Error("Academic execution disabled");
const test = process.env.NODE_ENV === "test";
const db = createDatabase(test);
await checkConnection(db, test);
await cleanProjectSandboxes();
const stops = (["reference", "run", "submit", "rejudge"] as const).map((kind) =>
  pool(
    db,
    kind,
    1,
    (ticket, signal) =>
      kind === "reference"
        ? processReference(db, key, dockerRunner, ticket, signal)
        : processApplication(db, key, dockerRunner, kind, ticket, signal),
    () => console.error("Execution queue unavailable"),
    {
      host:
        process.env.DB_CONNECTION_MODE === "compose" ? "redis" : "127.0.0.1",
      port: 6379,
    },
  ),
);
const shutdown = new AbortController();
const monitoring = (async () => {
  while (!shutdown.signal.aborted) {
    const redis = executionRedis();
    try {
      const docker = await dockerHealthy();
      await redis.connect();
      await redis.set(
        runnerKey,
        JSON.stringify({
          checkedAt: new Date().toISOString(),
          readyWorkers: stops.filter((stop) => stop.ready()).length,
          docker,
        }),
        "EX",
        15,
      );
    } catch {
      if (!shutdown.signal.aborted) console.error("Runner status unavailable");
    } finally {
      redis.disconnect();
    }
    await pause(3000, undefined, { signal: shutdown.signal }).catch(() => {});
  }
})();
const reviewed = (async () => {
  while (!shutdown.signal.aborted) {
    try {
      await applyReviewed(db, key, dockerRunner, shutdown.signal);
    } catch {
      if (!shutdown.signal.aborted)
        console.error("Approved input verification unavailable");
    }
    await pause(2000);
  }
})();
await new Promise<void>((resolve) => {
  for (const name of ["SIGTERM", "SIGINT"]) process.once(name, () => resolve());
});
shutdown.abort();
await Promise.all([monitoring, reviewed, ...stops.map((stop) => stop())]);
await db.$disconnect();
