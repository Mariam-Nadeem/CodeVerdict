import { spawn } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { databaseEnvironment } from '../src/config/database.ts';
import { loadSettings } from './extend-env.mjs';
import { rejectOverrides, root } from './init-env.mjs';

export function scopedEnvironment(directory, stage, purpose, parent) {
  rejectOverrides(parent);
  const settings = loadSettings(directory);
  const env = databaseEnvironment(settings, stage, purpose);
  if (stage === 'development' && purpose === 'runtime')
    env.PORT = settings.PORT;
  if (stage === 'development' && purpose === 'runtime') {
    env.AUTH_MAC_KEY = parent.AUTH_MAC_KEY;
    env.AUTH_ORIGIN = parent.AUTH_ORIGIN;
    for (const key of [
      'CASE_KEY',
      'MAIL_KEY',
      'SMTP_HOST',
      'SMTP_PORT',
      'SMTP_USER',
      'SMTP_PASSWORD',
      'SMTP_FROM',
    ])
      if (parent[key]) env[key] = parent[key];
  }
  return env;
}

const backend = join(root, 'backend');
const vitest = 'node_modules/vitest/vitest.mjs';
const prisma = '../node_modules/prisma/build/index.js';
const commands = new Map([
  ['dev', ['src/server.ts']],
  ['start', ['dist/server.js']],
  ['integration', [vitest, 'run', '--config', 'vitest.db.config.ts']],
  ['migration', ['scripts/check-migration.mjs']],
  ['unit', [vitest, 'run']],
  ['watch', [vitest]],
  ['validate', [prisma, 'validate', '--config', '../prisma.config.ts']],
  ['generate', [prisma, 'generate', '--config', '../prisma.config.ts']],
]);

export function verificationEnvironment() {
  return { NODE_ENV: 'test', PATH: '/usr/bin:/bin' };
}

export function launch(command, directory = root) {
  let env = verificationEnvironment();
  try {
    const test = command === 'integration' || command === 'migration';
    if (test || command === 'dev' || command === 'start') {
      if (!test && process.env.CV_ACTIVATE_DEVELOPMENT !== 'approved')
        throw new Error();
      env = {
        PATH: '/usr/bin:/bin',
        ...scopedEnvironment(
          test ? directory : root,
          test ? 'test' : 'development',
          command === 'migration' ? 'migration' : 'runtime',
          process.env,
        ),
      };
    }
  } catch {
    console.error('Database launch blocked pending verified configuration.');
    process.exitCode = 1;
    return;
  }
  const args = commands.get(command);
  if (!args) {
    console.error(
      'Database launch blocked pending provisioning and verified cutover.',
    );
    process.exitCode = 1;
    return;
  }
  // Vite loads local dotenv files independently. Keep child settings explicit.
  if (readdirSync(backend).some((name) => /^\.env($|\.)/.test(name))) {
    console.error('Unexpected backend environment file.');
    process.exitCode = 1;
    return;
  }
  const child = spawn(process.execPath, args, {
    cwd: args[0] === prisma ? join(backend, 'scripts') : backend,
    env,
    stdio: 'inherit',
  });
  for (const signal of ['SIGINT', 'SIGTERM'])
    process.on(signal, () => child.kill(signal));
  child.on('error', () => {
    console.error('Verification launch failed.');
    process.exitCode = 1;
  });
  child.on('exit', (code) => {
    process.exitCode = code ?? 1;
  });
}
if (import.meta.main) launch(process.argv[2]);
