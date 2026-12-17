import assert from "node:assert/strict";
import { setTimeout as pause } from "node:timers/promises";
import { createDatabase, checkConnection } from "../backend/src/db/client.ts";
import { activateDemo } from "../backend/src/db/activate.ts";
import { readKey, open } from "../backend/src/seal.ts";
import { save, policy } from "../backend/src/admin/settings.ts";
import { processOne } from "../backend/src/ai/work.ts";
import { academicMock } from "../backend/src/ai/academic.ts";
import { dockerRunner } from "./docker.ts";
import { academic } from "../backend/src/execution/gate.ts";
const key = readKey(process.env.CASE_KEY),
  mail = readKey(process.env.MAIL_KEY);
assert(academic() && key && mail && !key.equals(mail));
const db = createDatabase(true);
const signal = AbortSignal.timeout(3600000);
try {
  await checkConnection(db, true);
  const admin = await db.account.findFirstOrThrow({ where: { role: "Admin" } });
  if (!(await policy(db)).aiEnabled)
    await db.$transaction((tx) =>
      save(tx, admin.id, { version: 1, aiEnabled: true }),
    );
  for (let pass = 1; pass <= 2; pass++) {
    await activateDemo(db, key, mail, dockerRunner, signal);
    assert.equal(await db.publication.count(), 10);
    assert.equal(
      await db.exam.count({ where: { published_at: { not: null } } }),
      1,
    );
    assert.equal(await db.exam_problem.count(), 5);
    assert.equal(await db.submission.count(), 3);
    console.log("Verified seed inventory, pass", pass);
  }
  for (;;) {
    signal.throwIfAborted();
    while (await processOne(db, key, academicMock)) {}
    const samples = await db.submission.findMany({
      include: { job: true },
      orderBy: { request_key: "asc" },
    });
    if (samples.every((s) => s.score !== null)) {
      assert.deepEqual(
        samples.map((s) => s.job.verdict),
        ["Accepted", "Wrong Answer", "Compilation Error"],
      );
      const work = await db.ai_work.findMany({
        where: { attempt: { not: null } },
      });
      assert.equal(work.length, 3);
      for (const row of work) {
        const result = open<{ mock: boolean; state: string; review: boolean }>(
          key,
          row.id + "result",
          row.result!,
        );
        assert(result.mock && result.state === "assessed");
        if (row.attempt === samples[1]!.id) assert(result.review);
      }
      console.log(
        "Accepted, Wrong Answer and Compilation Error stored with mock assessments and constant-output review",
      );
      break;
    }
    assert(!samples.some((s) => s.job.state === "exhausted"));
    await pause(1500);
  }
} finally {
  await db.$disconnect();
}
