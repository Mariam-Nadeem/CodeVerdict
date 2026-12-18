import { parseEnv } from 'node:util';
import { readFileSync } from 'node:fs';
const fixture = parseEnv(readFileSync(process.argv[2], 'utf8'));
const env = {
  PATH: process.env.PATH,
  HOME: process.env.HOME,
  NODE_ENV: 'test',
  CV_DISPOSABLE: 'yes',
  DB_CONNECTION_MODE: 'wsl',
  ACADEMIC_EXECUTION: 'synthetic-only',
  TEST_DATABASE_URL:
    'postgresql://cv_test_app:' +
    fixture.TEST_POSTGRES_APP_PASSWORD +
    '@127.0.0.1:5433/codeverdict_test',
  CASE_KEY: fixture.CASE_KEY,
};
for (const name of Object.keys(fixture))
  if (name.startsWith('DB_') || name === 'SHUTDOWN_TIMEOUT_MS')
    env[name] = fixture[name];
env.DB_POOL_MAX = '2';
process.env = env;
if (process.argv[3] === 'seed') {
  process.env.MAIL_KEY = fixture.MAIL_KEY;
  await import('../../runner/seed.ts');
} else await import('../../runner/service.ts');
