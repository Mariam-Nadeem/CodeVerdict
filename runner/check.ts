import assert from "node:assert/strict";
import { execute } from "./docker.ts";
const examples = {
  python: "print(input())",
  javascript: 'process.stdout.write(require("fs").readFileSync(0))',
  cpp: "#include <iostream>\nint main(){std::cout<<std::cin.rdbuf();}",
} as const;
for (const language of Object.keys(examples) as (keyof typeof examples)[]) {
  const result = await execute(language, examples[language], "42\n", 3000, 128);
  assert.equal(result.reason, "exit");
  assert.equal(result.stdout.toString(), "42\n");
  console.log(language, "passed");
}
const probe = await execute(
  "python",
  `
import os
from pathlib import Path
assert os.getuid()==65534
assert not Path('/var/run/docker.sock').exists()
assert set(os.listdir('/sys/class/net'))=={'lo'}
assert os.statvfs('/').f_flag & os.ST_RDONLY
status=dict(line.split(':',1) for line in Path('/proc/self/status').read_text().splitlines())
assert int(status['CapEff'],16)==0 and int(status['NoNewPrivs'])==1 and int(status['Seccomp'])==2
def limit(key): return Path('/sys/fs/cgroup',key).read_text().strip()
assert limit('memory.max')==str(128*1024**2)
assert limit('memory.swap.max')=='0'
assert limit('cpu.max')=='100000 100000'
assert limit('pids.max')=='32'
`,
  "",
  3000,
  128,
);
assert.equal(probe.reason, "exit");
for (const [reason, source] of [
  ["runtime", "raise Exception()"],
  ["timeout", "while True: pass"],
  ["output", 'print("x"*1100000)'],
  ["oom", "a=bytearray(200000000)"],
] as const) {
  assert.equal((await execute("python", source, "", 1500, 64)).reason, reason);
}
assert.equal(
  (await execute("cpp", "invalid", "", 1000, 128)).reason,
  "compile",
);
console.log("containment checks passed");
