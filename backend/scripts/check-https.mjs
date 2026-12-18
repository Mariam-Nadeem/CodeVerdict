import { createServer } from 'vite';
import { readFileSync } from 'node:fs';
import { request } from 'node:https';
import { randomUUID } from 'node:crypto';
import { setTimeout as wait } from 'node:timers/promises';
const cert = readFileSync('.env.integration/tls/cert.pem');
const vite = await createServer({
  configFile: false,
  envFile: false,
  root: 'frontend',
  logLevel: 'silent',
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
    https: { key: readFileSync('.env.integration/tls/key.pem'), cert },
    proxy: {
      '/api/v1': { target: 'http://127.0.0.1:3000', changeOrigin: false },
    },
  },
});
const origin = 'https://localhost:5173',
  cookies = new Map();
let csrf;
function check(v) {
  if (!v) throw Error('check failed');
}
async function call(path, status, data, source = origin) {
  const method = data
    ? 'POST'
    : path === '/sessions/current'
      ? 'DELETE'
      : 'GET';
  const r = await new Promise((resolve, reject) =>
    request(
      origin + '/api/v1' + path,
      {
        ca: cert,
        family: 4,
        method,
        headers: {
          origin: source,
          'content-type': 'application/json',
          cookie: [...cookies.values()].join('; '),
          ...(csrf ? { 'X-CSRF-Token': csrf } : {}),
        },
      },
      resolve,
    )
      .on('error', reject)
      .end(JSON.stringify(data)),
  );
  console.log(method, path, r.statusCode);
  check(r.statusCode === status);
  for (const line of r.headers['set-cookie'] ?? []) {
    check(
      ['Path=/', 'HttpOnly', 'Secure', 'SameSite=Strict'].every((x) =>
        line.includes(x),
      ) && !line.includes('Domain='),
    );
    cookies.set(line.split('=')[0], line.split(';')[0]);
  }
  if (path === '/me') {
    csrf = r.headers['x-csrf-token'];
    check(csrf && cookies.get('__Host-cv-csrf') === '__Host-cv-csrf=' + csrf);
  }
  let s = '';
  for await (const chunk of r) s += chunk;
  return s && JSON.parse(s);
}
try {
  await vite.listen();
  const email = randomUUID() + '@example.test',
    password = randomUUID();
  await call('/me', 401);
  await call(
    '/registrations',
    403,
    { email, password },
    'https://wrong.example',
  );
  await call('/registrations', 202, { email, password });
  let msg;
  for (let i = 0; i < 15 && !msg; i++) {
    await wait(1000);
    msg = (
      await (await fetch('http://127.0.0.1:8025/api/v1/messages')).json()
    ).messages.find((m) => m.To.some((t) => t.Address === email));
  }
  check(msg);
  const detail = await (
    await fetch('http://127.0.0.1:8025/api/v1/message/' + msg.ID)
  ).json();
  const token = detail.Text.match(
    /https:\/\/localhost:5173\/verify#token=([\w-]{43})/,
  )[1];
  await call('/verifications/confirm', 204, { token });
  await call('/sessions', 201, { email, password });
  check(cookies.has('__Host-cv'));
  check((await call('/me', 200)).role === 'Student');
  await call('/admin/settings', 403);
  await call('/sessions/current', 204);
  await call('/me', 401);
} catch {
  console.error('HTTPS integration check failed.');
  process.exitCode = 1;
} finally {
  await vite.close();
}
