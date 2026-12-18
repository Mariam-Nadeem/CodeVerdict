// Trusted fixture launcher. Send one scoped environment over stdin, never
// through Docker arguments or the container environment configuration.
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { databaseEnvironment } from '../src/config/database.ts';
import { loadSettings } from './extend-env.mjs';
import { rejectOverrides } from './init-env.mjs';
import { root } from './init-env.mjs';
const [directory, network] = process.argv.slice(2);
if (
  process.getuid() === 0 ||
  !/^\/tmp\/cv2b-[a-zA-Z0-9]{12}$/.test(directory) ||
  network !== directory.slice(5).toLowerCase() + '_testing'
)
  process.exit(1);
const mounts = [
  'prisma',
  'prisma.config.ts',
  'src',
  'tests',
  'node_modules',
  'package.json',
  'vitest.db.config.ts',
  'scripts/check-migration.mjs',
  'scripts/seed.mjs',
  'scripts/demo.mjs',
].flatMap((name) => [
  '-v',
  join(root, 'backend', name) + ':/backend/' + name + ':ro',
]);
const credentials = {
  ADMIN_EMAIL: 'fixture@example.test',
  ADMIN_PASSWORD: crypto.randomUUID() + crypto.randomUUID(),
};
const demo = {
  AUTH_MAC_KEY: crypto.randomUUID() + crypto.randomUUID(),
  MAIL_KEY:
    crypto.randomUUID().replaceAll('-', '') +
    crypto.randomUUID().replaceAll('-', ''),
  CASE_KEY:
    crypto.randomUUID().replaceAll('-', '') +
    crypto.randomUUID().replaceAll('-', ''),
  DEMO_CODE: crypto.randomUUID(),
  DEMO_OPENS: new Date().toISOString(),
  DEMO_CLOSES: new Date(Date.now() + 3600000).toISOString(),
};
for (let i = 0; i < 12; i++)
  demo[i < 2 ? 'DEMO_TEACHER_' + (i + 1) : 'DEMO_STUDENT_' + (i - 1)] =
    crypto.randomUUID() + crypto.randomUUID();
const deploy = [
  'node_modules/prisma/build/index.js',
  'migrate',
  'deploy',
  '--config',
  'prisma.config.ts',
];
for (const step of [
  'check',
  'deploy',
  'deploy',
  'check',
  'seed',
  'seed',
  'demo',
  'demo',
  'runtime',
]) {
  const purpose = step === 'runtime' ? 'runtime' : 'migration';
  rejectOverrides(process.env);
  const env = databaseEnvironment(
    { ...loadSettings(directory), DB_CONNECTION_MODE: 'compose' },
    'test',
    purpose,
  );
  const args =
    step === 'demo'
      ? ['scripts/demo.mjs']
      : step === 'seed'
        ? ['scripts/seed.mjs']
        : step === 'deploy'
          ? deploy
          : purpose === 'migration'
            ? ['scripts/check-migration.mjs']
            : [
                'node_modules/vitest/vitest.mjs',
                'run',
                '--config',
                'vitest.db.config.ts',
                '--configLoader',
                'native',
                '--no-cache',
              ];
  const child = spawnSync(
    'docker',
    [
      'run',
      '--rm',
      '-i',
      '--pull',
      'never',
      '--network',
      network,
      '--read-only',
      '--cap-drop=ALL',
      '--security-opt=no-new-privileges',
      '--user',
      process.getuid() + ':' + process.getgid(),
      '--tmpfs',
      '/tmp',
      '-w',
      '/backend',
      '-v',
      process.execPath + ':/node:ro',
      ...mounts,
      '--entrypoint',
      '/node',
      'postgres:17.12-bookworm',
      '-e',
      `
 const env=JSON.parse(require('node:fs').readFileSync(0,'utf8'));
 const result=require('node:child_process').spawnSync('/node',process.argv.slice(1),{env,stdio:['ignore','inherit','inherit']});
 process.exit(result.status??1)`,
      ...args,
    ],
    {
      input: JSON.stringify({
        PATH: '/usr/bin:/bin',
        HOME: '/tmp',
        PRISMA_SCHEMA_ENGINE_BINARY:
          '/backend/node_modules/@prisma/engines/schema-engine-debian-openssl-3.0.x',
        ...env,
        ...(step === 'runtime' ? { CV_DISPOSABLE: 'yes' } : {}),
        ...(step === 'seed' ? credentials : {}),
        ...(step === 'demo' ? demo : {}),
      }),
      stdio: ['pipe', 'inherit', 'inherit'],
    },
  );
  if (child.status !== 0) process.exit(1);
}
