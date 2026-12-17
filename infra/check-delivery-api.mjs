// Only use with the fresh disposable delivery project and its generated env file.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';

const env = parseEnv(readFileSync(process.argv[2], 'utf8'));
const academic = process.argv[3] === 'academic';
const base = academic ? 'https://localhost:5173/api/v1' : 'http://127.0.0.1:3100/api/v1';
for (const [role, email, password, path] of [
  ['Admin', academic ? 'fixture@example.test' : env.ADMIN_EMAIL, env.ADMIN_PASSWORD, '/admin/settings'],
  ['Teacher', 'teacher1@example.test', env.DEMO_TEACHER_1, '/teacher/tests'],
  ['Student', 'student1@example.test', env.DEMO_STUDENT_1, '/admin/settings'],
]) {
  const cookies = new Map();
  let csrf;
  async function call(route, status, body) {
    const response = await fetch(base + route, {
      redirect: 'error',
      method: body ? 'POST' : 'GET',
      headers: {
        origin: 'https://localhost:5173',
        cookie: [...cookies.values()].join('; '),
        ...(body && { 'content-type': 'application/json', 'x-csrf-token': csrf }),
      },
      body: body && JSON.stringify(body),
    });
    assert.equal(response.status, status, role + ' ' + route + ' returned ' + response.status);
    for (const cookie of response.headers.getSetCookie())
      cookies.set(cookie.split('=')[0], cookie.split(';')[0]);
    csrf = response.headers.get('x-csrf-token');
    return response.json();
  }
  await call('/me', 401);
  await call(role === 'Admin' ? '/admin/sessions' : '/sessions', 201, { email, password });
  assert.equal((await call('/me', 200)).role, role);
  await call(path, role === 'Student' ? 403 : 200);
  console.log(role + ' session and access check passed.');
}
