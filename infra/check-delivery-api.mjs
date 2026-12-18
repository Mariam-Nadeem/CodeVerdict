// Only use with the fresh disposable delivery project and its generated env file.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { setTimeout as pause } from "node:timers/promises";
import { parseEnv } from "node:util";

const env = parseEnv(readFileSync(process.argv[2], "utf8"));
const academic = process.argv[3] === "academic";
const base = academic
  ? "https://localhost:5173/api/v1"
  : "http://127.0.0.1:3100/api/v1";
if (academic) {
  const home = await fetch("https://localhost:5173/");
  assert.equal(home.status, 200);
  const html = await home.text();
  assert.match(html, /type="module"/);
  const assets = [
    ...html.matchAll(/(?:src|href)="(\/assets\/[^"]+\.(?:js|css))"/g),
  ];
  assert(assets.length > 0);
  for (const [, path] of assets) {
    const asset = await fetch("https://localhost:5173" + path);
    assert.equal(asset.status, 200);
    assert.doesNotMatch(asset.headers.get("content-type") ?? "", /text\/html/);
    assert.doesNotMatch(
      await asset.text(),
      /CASE_KEY|MAIL_KEY|AUTH_MAC_KEY|hidden_data|sealed_input|sealed_expected/,
    );
  }
  assert.deepEqual(await (await fetch(base + "/health")).json(), {
    status: "ok",
    database: "up",
    queue: "up",
    runner: "up",
  });
  assert.equal((await fetch("http://mailpit:8025/livez")).status, 200);
  console.log("HTTPS frontend, API and Mailpit checks passed.");
}
for (const [role, email, password, path] of [
  [
    "Admin",
    academic ? "fixture@example.test" : env.ADMIN_EMAIL,
    env.ADMIN_PASSWORD,
    "/admin/settings",
  ],
  ["Teacher", "teacher1@example.test", env.DEMO_TEACHER_1, "/teacher/tests"],
  ["Student", "student4@example.test", env.DEMO_STUDENT_4, "/admin/settings"],
]) {
  const cookies = new Map();
  let csrf;
  async function call(route, status, body) {
    const response = await fetch(base + route, {
      redirect: "error",
      method: body ? "POST" : "GET",
      headers: {
        origin: "https://localhost:5173",
        cookie: [...cookies.values()].join("; "),
        ...(body && {
          "content-type": "application/json",
          "x-csrf-token": csrf,
          "idempotency-key": randomUUID(),
        }),
      },
      body: body && JSON.stringify(body),
    });
    assert.equal(
      response.status,
      status,
      role + " " + route + " returned " + response.status,
    );
    for (const cookie of response.headers.getSetCookie())
      cookies.set(cookie.split("=")[0], cookie.split(";")[0]);
    csrf = response.headers.get("x-csrf-token") ?? csrf;
    return response.json();
  }
  await call("/me", 401);
  await call(role === "Admin" ? "/admin/sessions" : "/sessions", 201, {
    email,
    password,
  });
  assert.equal((await call("/me", 200)).role, role);
  await call(path, role === "Student" ? 403 : 200);
  console.log(role + " session and access check passed.");
  if (academic && role === "Student" && process.env.CV_SMOKE_ONLY === "yes") {
    const { items } = await call("/tests", 200);
    const test = items.find(({ title }) => title === "Integer pairs");
    assert(test);
    await call("/tests/" + test.id + "/start", 200, {});
    const { problems } = await call("/tests/" + test.id, 200);
    const problemId = problems[0].id;
    const solve = await call(
      "/tests/" + test.id + "/problems/" + problemId,
      200,
    );
    assert.equal(solve.title, "Pair sum");
    async function execute(path, work) {
      const { id } = await call(path, 200, {
        testId: test.id,
        problemId,
        ...work,
      });
      for (let attempt = 0; attempt < 120; attempt++) {
        const result = await call(path + "/" + id, 200);
        if (result.status === "finished") return result;
        await pause(1000);
      }
      throw new Error("Execution did not finish for " + path);
    }
    const run = await execute("/runs", {
      language: "python",
      source: "print(sum(map(int, input().split())))",
    });
    assert.equal(run.verdict, "Accepted");
    assert.equal(run.cases.length, 2);
    const submit = await execute("/submissions", {
      language: "cpp",
      source:
        '#include <iostream>\nint main(){int a,b; std::cin>>a>>b; std::cout<<a+b<<"\\n";}',
    });
    assert.equal(submit.verdict, "Accepted");
    assert.equal(submit.execution.passed, 10);
    await call("/tests/" + test.id + "/results", 404);
    console.log(
      "HTTPS Student Run (Python, 2 public) and Submit (C++, 10 total): Accepted.",
    );
  }
}
