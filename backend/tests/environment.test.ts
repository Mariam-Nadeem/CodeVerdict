import { spawnSync } from 'node:child_process';
import {
  chmodSync,
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  statSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { parseSettings } from '../src/config/env.ts';

let dir: string;
const path = (name: string) => join(dir, name);
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'cv-env-'));
  mkdirSync(path('backend/src/config'), { recursive: true });
  mkdirSync(path('backend/scripts'));
  for (const name of [
    'scripts/init-env.mjs',
    'scripts/extend-env.mjs',
    'scripts/run-with-env.mjs',
    'src/config/database.ts',
    'src/config/env.ts',
  ])
    copyFileSync(name, path('backend/' + name));
  copyFileSync('../.env.example', path('.env.example'));
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));
function execute(args: string[], env: NodeJS.ProcessEnv = {}) {
  return spawnSync(process.execPath, args, {
    cwd: path('backend'),
    encoding: 'utf8',
    env,
    timeout: 5000,
  });
}
const init = () => execute(['scripts/init-env.mjs']);
const extend = () => execute(['scripts/extend-env.mjs']);
function legacy() {
  const contents = [
    'PORT=3000',
    'POSTGRES_USER=codeverdict',
    'POSTGRES_DB=codeverdict',
    'TEST_POSTGRES_USER=codeverdict_test',
  ];
  for (const prefix of ['', 'TEST_']) {
    const secret = (prefix ? 'b' : 'a').repeat(64);
    const name = prefix ? 'codeverdict_test' : 'codeverdict';
    contents.push(
      prefix + 'POSTGRES_PASSWORD=' + secret,
      prefix +
        'DATABASE_URL=postgresql://' +
        name +
        ':' +
        secret +
        '@127.0.0.1:' +
        (prefix ? '5433' : '5432') +
        '/' +
        name,
    );
  }
  return contents.join('\n') + '\n';
}
function write(text: string) {
  writeFileSync(path('.env'), text, { mode: 0o600 });
}
function read(file = '.env') {
  return readFileSync(path(file), 'utf8');
}

it('creates six private independent credentials once', () => {
  expect(init().status).toBe(0);
  const original = read();
  const settings = parseSettings(original);
  expect(statSync(path('.env')).mode & 0o777).toBe(0o600);
  const secrets = Object.entries(settings)
    .filter(([key]) => key.endsWith('_PASSWORD'))
    .map(([, value]) => value);
  expect(new Set(secrets).size).toBe(6);
  expect(init().status).toBe(1);
  expect(extend().status).toBe(1);
  expect(read() === original).toBe(true);
});

it('extends once without copying or changing bootstrap settings', () => {
  write(legacy());
  expect(extend().status).toBe(0);
  const extra = read('.env.roles');
  expect(statSync(path('.env.roles')).mode & 0o777).toBe(0o600);
  expect(extra.includes('a'.repeat(64)) || extra.includes('b'.repeat(64))).toBe(
    false,
  );
  expect(extend().status).toBe(1);
  expect(init().status).toBe(1);
  expect(read() === legacy() && read('.env.roles') === extra).toBe(true);
  const script = `import {scopedEnvironment} from './scripts/run-with-env.mjs';
 const env=scopedEnvironment('..','test','runtime',{UNRELATED:'private-marker'});
 if(!env.TEST_DATABASE_URL || Object.keys(env).some(k=>/PASSWORD|^DATABASE_URL|MIGRATION|UNRELATED/.test(k)))process.exit(1);`;
  expect(execute(['--input-type=module', '-e', script]).status).toBe(0);
});

it(
  'refuses missing, conflicting, unsafe and malformed files without disclosure',
  { timeout: 20000 },
  () => {
    expect(extend().status).toBe(1);
    for (const body of [
      legacy() + 'PORT=1',
      legacy() + 'POSTGRES_APP_PASSWORD=private-marker',
      legacy().replace('5433', '5432'),
      legacy().replace('PORT=3000', ''),
      legacy().replaceAll('b'.repeat(64), 'a'.repeat(64)),
    ]) {
      write(body);
      const result = extend();
      expect(result.status).toBe(1);
      expect(result.stdout + result.stderr).not.toMatch(
        /private-marker|postgresql|a{64}|b{64}/,
      );
      expect(existsSync(path('.env.roles'))).toBe(false);
    }
    write(legacy());
    chmodSync(path('.env'), 0o644);
    expect(extend().status).toBe(1);
    chmodSync(path('.env'), 0o600);
    symlinkSync(path('.env'), path('.env.roles'));
    expect(extend().status).toBe(1);
    expect(read() === legacy()).toBe(true);
  },
);

it(
  'rejects inherited settings and refuses premature cutover',
  { timeout: 20000 },
  () => {
    for (const key of [
      'DATABASE_URL',
      'TEST_DATABASE_URL',
      'MIGRATION_DATABASE_URL',
      'PGOPTIONS',
      'POSTGRES_PASSWORD',
      'DB_POOL_MAX',
      'NODE_ENV',
    ]) {
      const result = execute(['scripts/init-env.mjs'], {
        [key]: 'private-marker',
      });
      expect(result.status).toBe(1);
      expect(result.stderr).not.toContain('private-marker');
    }
    expect(existsSync(path('.env'))).toBe(false);
    for (const command of ['dev', 'start', 'integration'])
      expect(execute(['scripts/run-with-env.mjs', command]).stderr).toMatch(
        /blocked pending/,
      );
  },
);

it('passes only the allowlist to a real verification child', () => {
  mkdirSync(path('backend/node_modules/vitest'), { recursive: true });
  writeFileSync(
    path('backend/node_modules/vitest/vitest.mjs'),
    "console.log(Object.keys(process.env).sort().join(','))",
  );
  const result = execute(['scripts/run-with-env.mjs', 'unit'], {
    DATABASE_URL: 'private-marker',
    PGPASSWORD: 'private-marker',
    TEST_POSTGRES_PASSWORD: 'private-marker',
    UNRELATED: 'private-marker',
  });
  expect(result.status).toBe(0);
  expect(result.stdout.trim()).toBe('NODE_ENV,PATH');
  writeFileSync(path('backend/.env.test'), '');
  expect(execute(['scripts/run-with-env.mjs', 'unit']).status).toBe(1);
});
