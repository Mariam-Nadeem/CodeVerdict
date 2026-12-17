import { pool } from "../backend/src/execution/pool.ts";
import { processReference } from "../backend/src/execution/worker.ts";
import { dockerRunner } from "./docker.ts";

// Trusted runner only. The web process must never import this entry point.
export function startReferenceWorker(
  db: Parameters<typeof processReference>[0],
  key: Buffer,
  onFault: () => void,
) {
  if (key.length !== 32) throw new Error("Invalid case key");
  return pool(
    db,
    "reference",
    1,
    (ticket, shutdown) =>
      processReference(db, key, dockerRunner, ticket, shutdown),
    onFault,
  );
}
