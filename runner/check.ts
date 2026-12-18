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
const accessProbe = await execute(
  "python",
  `import os
from pathlib import Path
for path in ('/host/etc/passwd','/mnt/host/etc/passwd','/workspace/.env','/cases/hidden.json','/var/run/docker.sock'):
    try:
        Path(path).read_bytes()
        raise AssertionError('unexpectedly readable: '+path)
    except (FileNotFoundError, PermissionError, IsADirectoryError):
        pass
assert not any(k in os.environ for k in ('CASE_KEY','MAIL_KEY','AI_KEY','AUTH_MAC_KEY','DATABASE_URL'))
assert not any(p.name.lower() in ('cases','testcases','hidden','secrets') for p in Path('/').iterdir())
`,
  "",
  3000,
  128,
);
assert.equal(accessProbe.reason, "exit");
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

const boundaryCheck = execute(
  "python",
  `
import errno, os, socket, subprocess
from pathlib import Path
assert not any(k in os.environ for k in ('CASE_KEY','MAIL_KEY','AI_KEY','AUTH_MAC_KEY','DATABASE_URL','DOCKER_HOST'))
assert not Path('/host').exists()
assert not Path('/run/desktop').exists()
assert not Path('/workspace').exists()
assert not Path('/cases').exists()
assert sorted(p.name for p in Path('/tmp').iterdir()) == ['main']
assert os.statvfs('/tmp').f_blocks * os.statvfs('/tmp').f_frsize <= 16*1024**2
assert socket.socket().connect_ex(('192.0.2.1', 80)) == errno.ENETUNREACH
children = []
try:
    for i in range(34):
        children.append(subprocess.Popen(['sleep','3']))
    raise AssertionError()
except OSError as exc:
    assert exc.errno == errno.EAGAIN
finally:
    for p in children:
        p.kill()
        p.wait()
try:
    with open('/tmp/bounded','wb') as f:
        for i in range(17):
            f.write(b'x'*1048576)
    raise AssertionError()
except OSError as exc:
    assert exc.errno == errno.ENOSPC
`,
  "",
  5000,
  128,
);
const [boundary, peer] = await Promise.all([
  boundaryCheck,
  execute("javascript", 'console.log("peer completed")', "", 5000, 128),
]);
assert.equal(boundary.reason, "exit");
assert.equal(peer.reason, "exit");
assert.equal(peer.stdout.toString(), "peer completed\n");
const fresh = await execute(
  "python",
  "import os; assert not os.path.exists('/tmp/bounded')",
  "",
  2000,
  128,
);
assert.equal(fresh.reason, "exit");
console.log(
  "bounded processes, network, environment, case files, scratch space, disposal and concurrent peer checks passed",
);
