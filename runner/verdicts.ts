import assert from "node:assert/strict";
import {
  judge,
  limits,
  verifyReference,
} from "../backend/src/execution/judge.ts";
import { dockerRunner } from "./docker.ts";

const signal = new AbortController().signal;
const budget = { timeMs: 1500, memoryMiB: 64 };
const request = { stdin: "", limits: limits(budget, budget) };
const comparison = { mode: "exact" } as const;
for (const [language, source, expected] of [
  ["python", "print(42)", "Accepted"],
  ["javascript", "console.log(43)", "Wrong Answer"],
  ["cpp", "invalid", "Compilation Error"],
  ["python", "raise Exception()", "Runtime Error"],
  ["python", "while True: pass", "Time Limit Exceeded"],
  ["python", "a=bytearray(200000000)", "Memory Limit Exceeded"],
  ["python", 'print("x"*1100000)', "Output Limit Exceeded"],
  // Rejected source size simulates an invalid worker request.
  ["python", " ".repeat(65537), "Internal Error"],
] as const) {
  const result = await dockerRunner.execute(
    { ...request, language, source },
    signal,
  );
  assert.equal(judge(result, "42\n", comparison), expected);
  if (result.reason === "exit") {
    assert(result.memoryKiB > 0);
    assert.equal(result.stderr, "");
  }
  console.log(expected);
}
const check = await verifyReference(
  dockerRunner,
  {
    version: "fixture",
    language: "python",
    source: "print(int(input())**2)",
    comparison,
    limits: request.limits,
    cases: [
      { id: "1", visibility: "public", input: "2", expected: "4\n" },
      { id: "2", visibility: "hidden", input: "3", expected: "9\n" },
    ],
  },
  signal,
);
assert(check.passed);
console.log("reference passed");
