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
  ["python", "print(43)", "Wrong Answer"],
  ["python", "if :", "Compilation Error"],
  ["javascript", "console.log(42)", "Accepted"],
  ["javascript", "const =", "Compilation Error"],
  ["javascript", "throw Error()", "Runtime Error"],
  ["javascript", "while(true){}", "Time Limit Exceeded"],
  ["javascript", "Buffer.alloc(150000000,1)", "Memory Limit Exceeded"],
  ["javascript", "console.log('x'.repeat(1100000))", "Output Limit Exceeded"],
  ["cpp", '#include<cstdio>\nint main(){puts("42");}', "Accepted"],
  ["cpp", "int main(){}", "Wrong Answer"],
  ["cpp", "int main(){return 1;}", "Runtime Error"],
  ["cpp", "int main(){for(;;){}}", "Time Limit Exceeded"],
  [
    "cpp",
    "int main(){auto p=new volatile char[150000000];for(int i=0;i<150000000;i+=4096)p[i]=1;}",
    "Memory Limit Exceeded",
  ],
  [
    "cpp",
    "#include<cstdio>\nint main(){for(int i=0;i<1100000;i++)putchar(65);}",
    "Output Limit Exceeded",
  ],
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
  console.log(language, expected);
}
// Exercise the platform-fault mapping after student verdict cases. An oversized
// source is rejected before a sandbox is created and must not affect later jobs.
for (const language of ["python", "javascript", "cpp"] as const) {
  const fault = await dockerRunner.execute(
    { ...request, language, source: " ".repeat(65537) },
    signal,
  );
  assert.equal(judge(fault, "42\n", comparison), "Internal Error");
  console.log(language, "Internal Error");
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
