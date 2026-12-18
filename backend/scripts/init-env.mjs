import { randomBytes } from 'node:crypto';
import {
  closeSync,
  constants,
  fstatSync,
  lstatSync,
  openSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseSettings, readPort } from '../src/config/env.ts';
import { validateSettings } from '../src/config/database.ts';

export const root = fileURLToPath(new URL('../../', import.meta.url));
const template = parseSettings(
  readFileSync(join(root, '.env.example'), 'utf8'),
);
const original = new Set([
  'PORT',
  'POSTGRES_USER',
  'POSTGRES_PASSWORD',
  'POSTGRES_DB',
  'TEST_POSTGRES_USER',
  'TEST_POSTGRES_PASSWORD',
]);

export function rejectOverrides(env) {
  if (
    Object.keys(env).some((key) =>
      /^(?:TEST_)?(?:PG|POSTGRES_|DB_|DATABASE_|MIGRATION_|PORT$|SHUTDOWN_|NODE_ENV$)/i.test(
        key,
      ),
    )
  )
    throw new Error('Conflicting environment.');
}

export function privateSettings(path) {
  const fd = openSync(
    path,
    constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK,
  );
  try {
    const stat = fstatSync(fd);
    if (
      !stat.isFile() ||
      stat.uid !== process.getuid() ||
      (stat.mode & 0o777) !== 0o600 ||
      stat.nlink !== 1
    )
      throw new Error('Unsafe configuration file.');
    return parseSettings(readFileSync(fd, 'utf8'));
  } finally {
    closeSync(fd);
  }
}

export function validateBase(base) {
  for (const key of original)
    if (!base[key]) throw new Error('Missing ' + key + '.');
  readPort(base.PORT);
  validateSettings(base);
}

export function generate(directory, legacy) {
  const supplement = join(directory, '.env.roles');
  if (lstatSync(supplement, { throwIfNoEntry: false }))
    throw new Error('Supplement already exists.');
  const generated = {};
  for (const [key, value] of Object.entries(template)) {
    if (legacy && original.has(key)) continue;
    generated[key] = key.endsWith('_PASSWORD')
      ? randomBytes(32).toString('hex')
      : value;
  }
  validateBase({ ...legacy, ...generated });
  const contents = Object.entries(generated)
    .map(([key, value]) => key + '=' + value + '\n')
    .join('');
  writeFileSync(legacy ? supplement : join(directory, '.env'), contents, {
    flag: 'wx',
    mode: 0o600,
  });
}

export function run(action) {
  try {
    rejectOverrides(process.env);
    action();
  } catch (error) {
    console.error(
      /^Missing [A-Z_]+\.$/.test(error.message)
        ? error.message
        : 'Private environment setup failed. Check configuration, permissions and existing files.',
    );
    process.exitCode = 1;
  }
}
if (import.meta.main) run(() => generate(root));
