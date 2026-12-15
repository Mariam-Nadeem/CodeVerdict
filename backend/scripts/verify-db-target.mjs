import { spawnSync } from 'node:child_process';
import { lstatSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { generate, rejectOverrides, root } from './init-env.mjs';
import { loadSettings } from './extend-env.mjs';

function check(ok) {
  if (!ok) throw new Error('Database target rejected.');
}

// Render from an explicit protected setup directory. Never inherit Compose,
// libpq, dotenv or database overrides. Never forward Compose diagnostics.
export function verify(directory, stage) {
  check(stage === 'test' || stage === 'development');
  const settings = loadSettings(directory);
  const result = spawnSync(
    'docker',
    [
      'compose',
      '--env-file',
      '/dev/null',
      '-f',
      join(root, 'compose.yaml'),
      '-p',
      'cvcheck',
      '--profile',
      '*',
      'config',
      '--format',
      'json',
    ],
    {
      cwd: root,
      env: { PATH: '/usr/bin:/bin', ...settings },
      encoding: 'utf8',
    },
  );
  check(result.status === 0 && !result.stderr);
  return inspectTarget(JSON.parse(result.stdout), settings, stage);
}

export function inspectTarget(model, settings, stage) {
  check(stage === 'test' || stage === 'development');
  const test = stage === 'test';
  const prefix = test ? 'TEST_POSTGRES_' : 'POSTGRES_';
  const name = test ? 'db-test' : 'db';
  const network = test ? 'testing' : 'development';
  const jobName = name + '-provision';
  const db = model.services[name];
  const job = model.services[jobName];
  const admin = settings[prefix + 'USER'];
  const secret = settings[prefix + 'PASSWORD'];
  const policy = join(root, 'infra/postgres');
  const common = [
    'profiles',
    'command',
    'entrypoint',
    'environment',
    'image',
    'networks',
  ];
  for (const service of [db, job]) {
    const allowed = common.concat(
      service === db
        ? ['tmpfs', 'volumes', 'healthcheck', 'ports']
        : [
            'restart',
            'cap_drop',
            'read_only',
            'security_opt',
            'user',
            'volumes',
            'depends_on',
          ],
    );
    check(Object.keys(service).every((key) => allowed.includes(key)));
    check(service.image === 'postgres:17.12-bookworm');
    check(isDeepStrictEqual(service.networks, { [network]: null }));
  }
  check(
    model.networks[network].internal === true &&
      !model.networks[network].external,
  );
  check(
    isDeepStrictEqual(db.environment, {
      POSTGRES_DB: admin,
      POSTGRES_USER: admin,
      POSTGRES_PASSWORD: secret,
    }),
  );
  check(!db.command && !db.entrypoint && !db.depends_on);
  const data = '/var/lib/postgresql/data';
  if (test) check(!db.volumes && isDeepStrictEqual(db.tmpfs, [data]));
  else
    check(
      !db.tmpfs &&
        db.volumes.length === 1 &&
        db.volumes[0].type === 'volume' &&
        db.volumes[0].source === 'postgres_data' &&
        db.volumes[0].target === data,
    );
  const port = db.ports[0];
  check(
    db.ports.length === 1 &&
      port.host_ip === '127.0.0.1' &&
      port.published === (test ? '5433' : '5432') &&
      port.target === 5432,
  );
  check(
    isDeepStrictEqual(job.environment, {
      ADMIN_USER: admin,
      ADMIN_SECRET: secret,
      TARGET_DB: admin,
      MIGRATOR: settings[prefix + 'MIGRATION_USER'],
      MIGRATION_SECRET: settings[prefix + 'MIGRATION_PASSWORD'],
      RUNTIME: settings[prefix + 'APP_USER'],
      RUNTIME_SECRET: settings[prefix + 'APP_PASSWORD'],
    }),
  );
  check(
    isDeepStrictEqual(job.command, [stage]) &&
      isDeepStrictEqual(job.entrypoint, ['/bin/sh', '/policy/provision.sh']),
  );
  check(
    isDeepStrictEqual(Object.keys(job.depends_on), [name]) &&
      job.depends_on[name].condition === 'service_healthy',
  );
  check(
    job.user === 'postgres' &&
      job.read_only === true &&
      job.restart === 'no' &&
      isDeepStrictEqual(job.cap_drop, ['ALL']) &&
      isDeepStrictEqual(job.security_opt, ['no-new-privileges:true']),
  );
  const mount = job.volumes[0];
  check(
    job.volumes.length === 1 &&
      mount.type === 'bind' &&
      mount.source === policy &&
      mount.target === '/policy' &&
      mount.read_only === true,
  );
  const subset = {
    services: { [name]: db, [jobName]: job },
    networks: { [network]: { internal: true } },
  };
  const serialized = JSON.stringify(subset);
  for (const [key, value] of Object.entries(settings)) {
    if (key.endsWith('_PASSWORD') && key.startsWith('TEST_') !== test)
      check(!serialized.includes(value));
  }
  return subset;
}

if (import.meta.main) {
  try {
    const [stage, directory] = process.argv.slice(2);
    check(process.argv.length === 4);
    rejectOverrides(process.env);
    if (stage === 'prepare-test') {
      check(
        /^\/tmp\/cv2b-[a-zA-Z0-9]+$/.test(directory) &&
          readdirSync(directory).length === 0,
      );
      const stat = lstatSync(directory);
      check(
        stat.isDirectory() &&
          stat.uid === process.getuid() &&
          (stat.mode & 0o777) === 0o700,
      );
      generate(directory);
      const model = verify(directory, 'test');
      model.services.mailpit = {
        image: 'axllent/mailpit:v1.27.8',
        networks: ['testing'],
        cap_drop: ['ALL'],
        security_opt: ['no-new-privileges:true'],
        environment: { MP_MAX_MESSAGES: '100' },
      };
      writeFileSync(join(directory, 'test.json'), JSON.stringify(model), {
        mode: 0o600,
        flag: 'wx',
      });
    } else verify(directory, stage);
    console.log('Database configuration preflight passed.');
  } catch {
    console.error('Database configuration preflight failed.');
    process.exitCode = 1;
  }
}
