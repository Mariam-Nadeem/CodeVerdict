import { randomBytes } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import {
  mkdirSync,
  lstatSync,
  writeFileSync,
  realpathSync,
  readFileSync,
} from 'node:fs';
import { join } from 'node:path';
import {
  generate,
  privateSettings,
  rejectOverrides,
  root,
} from './init-env.mjs';
import { loadSettings } from './extend-env.mjs';
import { verify } from './verify-db-target.mjs';
import { databaseEnvironment } from '../src/config/database.ts';

const dir = join(root, '.env.integration');
const keys = join(dir, 'private');
const secret = () => randomBytes(32).toString('hex');
function check(ok) {
  if (!ok) throw new Error();
}
function docker(args, input) {
  const r = spawnSync('docker', args, {
    cwd: root,
    env: {
      PATH: '/usr/bin:/bin',
      HOME: process.env.HOME,
      DOCKER_HOST: 'unix:///var/run/docker.sock',
    },
    input,
    encoding: 'utf8',
  });
  if (r.status !== 0) {
    console.error(
      'Docker operation failed:',
      args.includes('compose')
        ? args.slice(args.indexOf('--profile') + 2).join(' ')
        : args[0],
    );
    throw new Error();
  }
  return r.stdout.trim();
}
function main(action) {
  rejectOverrides(process.env);
  check(process.getuid() !== 0);
  check(!process.env.DOCKER_HOST && !process.env.DOCKER_CONTEXT);
  if (action === 'init') {
    mkdirSync(dir, { mode: 0o700 });
    generate(dir);
    writeFileSync(
      keys,
      [
        'PROJECT=cvint' + randomBytes(10).toString('hex'),
        'ADMIN_EMAIL=admin@example.test',
        ...['ADMIN_PASSWORD', 'AUTH_MAC_KEY', 'CASE_KEY', 'MAIL_KEY'].map(
          (k) => k + '=' + secret(),
        ),
      ].join('\n') + '\n',
      { flag: 'wx', mode: 0o600 },
    );
    return;
  }
  const stat = lstatSync(dir);
  check(
    stat.isDirectory() &&
      stat.uid === process.getuid() &&
      (stat.mode & 0o777) === 0o700,
  );
  const {
    PROJECT,
    ADMIN_EMAIL,
    ADMIN_PASSWORD,
    AUTH_MAC_KEY,
    CASE_KEY,
    MAIL_KEY,
  } = privateSettings(keys);
  check(
    /^cvint[a-f0-9]{20}$/.test(PROJECT) && ADMIN_EMAIL === 'admin@example.test',
  );
  const secrets = [ADMIN_PASSWORD, AUTH_MAC_KEY, CASE_KEY, MAIL_KEY];
  check(
    new Set(secrets).size === 4 &&
      secrets.every((s) => /^[a-f0-9]{64}$/.test(s)),
  );
  const settings = { ...loadSettings(dir), DB_CONNECTION_MODE: 'compose' };
  const model = verify(dir, 'development');
  const { db } = model.services;
  delete db.ports;
  model.volumes = { postgres_data: { labels: { 'cv.integration': PROJECT } } };
  const volume = PROJECT + '_postgres_data';
  const exists = docker(['volume', 'ls', '-q']).split('\n').includes(volume);
  if (exists) {
    check(readFileSync(join(dir, 'initialized'), 'utf8') === PROJECT);
    check(
      docker([
        'volume',
        'inspect',
        '-f',
        '{{index .Labels "cv.integration"}}',
        volume,
      ]) === PROJECT,
    );
  } else {
    check(
      action === 'setup' &&
        !lstatSync(join(dir, 'initialized'), { throwIfNoEntry: false }),
    );
    for (const cmd of [
      ['ps', '-aq'],
      ['network', 'ls', '-q'],
      ['volume', 'ls', '-q'],
    ])
      check(
        !docker([
          ...cmd,
          '--filter',
          'label=com.docker.compose.project=' + PROJECT,
        ]),
      );
  }
  const common = {
    networks: ['development'],
    cap_drop: ['ALL'],
    security_opt: ['no-new-privileges:true'],
  };
  model.services.mailpit = {
    ...common,
    image: 'axllent/mailpit:v1.35.1',
    environment: { MP_MAX_MESSAGES: '100' },
  };
  const client = {
    ...common,
    image: db.image,
    user: process.getuid() + ':' + process.getgid(),
    working_dir: '/backend',
    read_only: true,
    tmpfs: ['/tmp'],
    entrypoint: [
      '/usr/bin/env',
      '-u',
      'PGDATA',
      '-u',
      'PG_MAJOR',
      '-u',
      'PG_VERSION',
      '-u',
      'PG_SHA256',
      '/node',
    ],
    volumes: [
      realpathSync(process.execPath) + ':/node:ro',
      ...[
        'src',
        'node_modules',
        'package.json',
        'prisma',
        'prisma.config.ts',
        'scripts/seed.mjs',
      ].map(
        (p) =>
          realpathSync(join(root, 'backend', p)) + ':/backend/' + p + ':ro',
      ),
    ],
  };
  model.services.background = {
    ...client,
    command: ['src/background.ts'],
    environment: {
      ...databaseEnvironment(settings, 'development', 'runtime'),
      CASE_KEY,
      MAIL_KEY,
    },
  };
  model.services.api = {
    ...client,
    command: ['src/server.ts'],
    environment: {
      ...databaseEnvironment(settings, 'development', 'runtime'),
      AUTH_MAC_KEY,
      CASE_KEY,
      MAIL_KEY,
      AUTH_ORIGIN: 'https://localhost:5173',
      SMTP_HOST: 'mailpit',
      SMTP_PORT: '1025',
      SMTP_FROM: 'judge@example.test',
    },
    healthcheck: {
      test: [
        'CMD',
        '/node',
        '-e',
        "fetch('http://127.0.0.1:3000/api/v1/health').then(r=>process.exit(r.ok?0:1))",
      ],
      interval: '3s',
      timeout: '3s',
      retries: 15,
    },
  };
  // Internal bridges can suppress host port publishing. Only this credential-free
  // TCP forwarder joins the publishing bridge. Neither destination is caller-controlled.
  model.networks.loopback = {};
  model.services.gateway = {
    ...common,
    image: db.image,
    user: client.user,
    read_only: true,
    networks: ['development', 'loopback'],
    ports: ['127.0.0.1:3000:3000', '127.0.0.1:8025:8025'],
    volumes: [
      client.volumes[0],
      join(root, 'backend/scripts/loopback.mjs') + ':/loopback.mjs:ro',
    ],
    entrypoint: ['/node', '/loopback.mjs'],
    healthcheck: {
      test: [
        'CMD',
        '/node',
        '-e',
        "Promise.all(['http://127.0.0.1:3000/api/v1/health','http://127.0.0.1:8025/'].map(async url=>{if(!(await fetch(url)).ok)process.exit(1)}))",
      ],
      interval: '4s',
      timeout: '3s',
      retries: 10,
    },
  };
  const migration = databaseEnvironment(settings, 'development', 'migration');
  model.services.migrate = {
    ...client,
    profiles: ['provision'],
    environment: {
      ...migration,
      HOME: '/tmp',
      PRISMA_SCHEMA_ENGINE_BINARY:
        '/backend/node_modules/@prisma/engines/schema-engine-debian-openssl-3.0.x',
    },
    command: [
      'node_modules/prisma/build/index.js',
      'migrate',
      'deploy',
      '--config',
      'prisma.config.ts',
    ],
  };
  model.services.seed = {
    ...client,
    profiles: ['provision'],
    environment: { ...migration, ADMIN_EMAIL, ADMIN_PASSWORD },
    command: ['scripts/seed.mjs'],
  };
  const compose = (...args) =>
    docker(
      [
        'compose',
        '--env-file',
        '/dev/null',
        '-p',
        PROJECT,
        '-f',
        '-',
        '--profile',
        'provision',
        ...args,
      ],
      JSON.stringify(model),
    );
  const up = (...services) =>
    compose(
      'up',
      '--pull',
      'never',
      ...(services.length === 1 && services[0] === 'mailpit'
        ? []
        : ['--no-recreate']),
      '--wait',
      '--wait-timeout',
      '75',
      ...services,
    );
  const job = (name) => {
    compose('run', '--rm', '-T', '--no-deps', '--pull', 'never', name);
    console.log(name + ' passed');
  };
  if (action === 'stop' || action === 'restart')
    compose('stop', 'gateway', 'api', 'background', 'mailpit', 'db');
  if (action === 'stop') return;
  check(
    ['start', 'restart', 'setup', 'migrate', 'seed', 'provision'].includes(
      action,
    ),
  );
  up('db');
  const cid = compose('ps', '-q', 'db');
  check(
    docker([
      'inspect',
      '-f',
      '{{range .Mounts}}{{.Name}}{{end}} {{range $k,$v := .NetworkSettings.Networks}}{{$k}}{{end}}',
      cid,
    ]) ===
      volume + ' ' + PROJECT + '_development',
  );
  check(
    docker([
      'network',
      'inspect',
      '-f',
      '{{.Internal}} {{index .Labels "com.docker.compose.project"}}',
      PROJECT + '_development',
    ]) ===
      'true ' + PROJECT,
  );
  if (!exists)
    writeFileSync(join(dir, 'initialized'), PROJECT, {
      flag: 'wx',
      mode: 0o600,
    });
  if (['setup', 'provision', 'migrate', 'seed'].includes(action)) {
    check(!compose('ps', '-q', 'api', 'background'));
    job('db-provision');
    if (action === 'setup' || action === 'migrate') {
      job('migrate');
      job('db-provision');
    }
    if (action === 'setup' || action === 'seed') job('seed');
  }
  if (['setup', 'start', 'restart'].includes(action)) {
    up('mailpit');
    up('api');
    up('background');
    up('gateway');
  }
}
try {
  process.umask(0o077);
  main(process.argv[2]);
  console.log('Integration command completed.');
} catch {
  console.error(
    'Integration stopped. Check private state, local Docker, ports and prerequisites. Preserve existing resources.',
  );
  process.exitCode = 1;
}
