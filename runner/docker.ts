import { execFile, spawn } from "node:child_process";
import { promisify } from "node:util";
import { randomUUID } from "node:crypto";
import type { Language, Runner } from "../backend/src/execution/judge.ts";

export const images = {
  python:
    "python:3.14-slim-bookworm@sha256:8113e7fe6bf6713f1db2c837e440008dee31fa8455f28f7cc9b087044436edba",
  cpp: "gcc:15-bookworm@sha256:c74b2d34b775e6a1b14b13b1d41dc7233f62a18f7a6a4e139e0cf59eeab2e070",
  javascript:
    "node:24-bookworm-slim@sha256:987aaf3d2df4ec9686fff519d7a4f88b30843b1eed8576c14a045db49fcced96",
};
const command = promisify(execFile);
const docker = async (...args: string[]) =>
  (await command("docker", args, { timeout: 15000 })).stdout.trim();
const project = process.env.CV_SANDBOX_SCOPE;
if (project && !/^cv(?:show|academic)[a-z0-9]{8,10}$/.test(project))
  throw new Error("Invalid sandbox project");
const projectLabel = project && "codeverdict.academic.project=" + project;

export async function dockerHealthy() {
  try {
    const result = await command(
      "docker",
      ["version", "--format", "{{.Server.Version}}"],
      { timeout: 2000 },
    );
    return Boolean(result.stdout.trim());
  } catch {
    return false;
  }
}

export async function cleanProjectSandboxes() {
  if (!projectLabel) return;
  const ids = await docker("ps", "-aq", "--filter", "label=" + projectLabel);
  if (!ids) return;
  const containers = ids.split("\n");
  if (!containers.every((id) => /^[0-9a-f]{12,64}$/.test(id)))
    throw new Error("Invalid sandbox inventory");
  await docker("rm", "-f", ...containers);
}

// Only a fixed program or compiler command runs. Source and binaries are
// length-framed separately from stdin, never interpolated in shell scripts.
async function stage(
  language: Language,
  payload: Buffer,
  input: string,
  ms: number,
  memory: number,
  compile: boolean,
  signal: AbortSignal,
) {
  const name = "cv-job-" + randomUUID();
  const program = compile
    ? language === "cpp"
      ? "g++ -std=c++20 -x c++ main -o binary && cat binary"
      : language === "python"
        ? "python3 -IB -m py_compile main"
        : "node --check main"
    : language === "cpp"
      ? "chmod 700 main && exec ./main"
      : language === "python"
        ? "exec python3 -IB main"
        : "exec node main";
  const script =
    'head -c "$1" > main || exit 125; (' +
    program +
    '); status=$?; read peak < /sys/fs/cgroup/memory.peak || exit 125; printf "\\npeak=%s\\n" "$peak" >&2; exit "$status"';
  const id = await docker(
    "create",
    "--pull=never",
    "--name",
    name,
    "--label",
    "codeverdict.academic=1",
    ...(projectLabel ? ["--label", projectLabel] : []),
    "-i",
    "--user",
    "65534:65534",
    "--network=none",
    "--read-only",
    "--cap-drop=ALL",
    "--security-opt=no-new-privileges",
    "--log-driver=none",
    "--pids-limit=32",
    "--cpus=1",
    "--memory=" + memory + "m",
    "--memory-swap=" + memory + "m",
    "--ulimit",
    "core=0",
    "--ulimit",
    "cpu=" + Math.ceil(ms / 1000),
    "--shm-size=1m",
    "--tmpfs",
    "/tmp:rw,nosuid,nodev,exec,size=" + (compile ? 64 : 16) + "m,mode=1777",
    "-w",
    "/tmp",
    "--entrypoint",
    "timeout",
    images[language],
    "-s",
    "KILL",
    ms / 1000 + "s",
    "sh",
    "-c",
    script,
    "stage",
    String(payload.length),
  );
  try {
    signal.throwIfAborted();
    const child = spawn("docker", ["start", "-ai", id], {
      signal,
      timeout: ms + 3000,
      killSignal: "SIGKILL",
    });
    const out: Buffer[] = [],
      err: Buffer[] = [];
    let bytes = 0;
    for (const [stream, list] of [
      [child.stdout, out],
      [child.stderr, err],
    ] as const) {
      stream.on("data", (chunk: Buffer) => {
        bytes += chunk.length;
        if (bytes > 1048576 + 32) child.kill("SIGKILL");
        else list.push(chunk);
      });
    }
    child.stdin.on("error", () => {});
    child.stdin.end(Buffer.concat([payload, Buffer.from(input)]));
    const code = await new Promise<number | null>((resolve, reject) =>
      child.once("error", reject).once("close", resolve),
    );
    if (bytes > 1048576 + 32) return { reason: "output" } as const;
    const state = JSON.parse(
      await docker("inspect", "-f", "{{json .State}}", id),
    );
    if (state.OOMKilled) return { reason: "oom" } as const;
    if (
      state.Running ||
      state.Error ||
      code !== state.ExitCode ||
      code === null
    )
      throw Error("runner failure");
    if (code === 137 || code === 152) return { reason: "timeout" } as const;
    if (code !== 0) return { reason: compile ? "compile" : "runtime" } as const;
    const diagnostics = Buffer.concat(err).toString();
    const peak = /\npeak=(\d+)\n$/.exec(diagnostics);
    if (!peak || !Number.isSafeInteger(Number(peak[1])))
      throw Error("missing peak");
    if (bytes - peak[0].length > 1048576) return { reason: "output" } as const;
    return {
      memoryKiB: Math.ceil(Number(peak[1]) / 1024),
      reason: "exit",
      stdout: Buffer.concat(out),
      stderr: diagnostics.slice(0, peak.index),
      timeMs: Date.parse(state.FinishedAt) - Date.parse(state.StartedAt),
    } as const;
  } finally {
    await docker("rm", "-f", id);
  }
}

export async function execute(
  language: Language,
  source: string,
  input: string,
  ms: number,
  memory: number,
  signal = new AbortController().signal,
) {
  if (
    !Object.hasOwn(images, language) ||
    !Number.isInteger(ms) ||
    ms < 1 ||
    ms > 60000 ||
    !Number.isInteger(memory) ||
    memory < 6 ||
    memory > 4096 ||
    Buffer.byteLength(source) > 65536 ||
    Buffer.byteLength(input) > 1048576
  )
    throw RangeError();
  let payload: Buffer = Buffer.from(source);
  if (language === "cpp") {
    const result = await stage(language, payload, "", 10000, 512, true, signal);
    if (result.reason !== "exit") return result;
    payload = result.stdout;
  }
  const result = await stage(
    language,
    payload,
    input,
    ms,
    memory,
    false,
    signal,
  );
  // Interpreters parse before executing. Classify a nonzero exit with a
  // separate syntax check, without trusting submitted diagnostics.
  if (language !== "cpp" && result.reason === "runtime") {
    const syntax = await stage(language, payload, "", 10000, 512, true, signal);
    if (syntax.reason !== "exit") return syntax;
  }
  return result;
}

export const dockerRunner: Runner = {
  async execute({ language, source, stdin, limits }, signal) {
    signal.throwIfAborted();
    try {
      const result = await execute(
        language,
        source,
        stdin,
        limits.wallMs,
        limits.memoryMiB,
        signal,
      );
      if (result.reason !== "exit") return { reason: result.reason };
      return {
        ...result,
        exitCode: 0,
        stdout: result.stdout.toString(),
      };
    } catch {
      signal.throwIfAborted();
      return { reason: "fault" };
    }
  },
};
