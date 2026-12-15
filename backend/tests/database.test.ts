import { expect, it } from 'vitest';
import {
  validateUrl,
  readDatabaseUrl,
  databaseEnvironment,
  validateSettings,
} from '../src/config/database.ts';
import { readFileSync } from 'node:fs';
import { parseSettings } from '../src/config/env.ts';

const settings = parseSettings(readFileSync('../.env.example', 'utf8'));
let index = 0;
for (const key of Object.keys(settings))
  if (key.endsWith('_PASSWORD')) settings[key] = String(++index).repeat(64);
const marker = 'a'.repeat(64);
const local = 'postgresql://cv_app:' + marker + '@127.0.0.1:5432/codeverdict';

for (const stage of ['development', 'test'] as const) {
  for (const mode of ['wsl', 'compose'] as const) {
    for (const purpose of ['runtime', 'migration'] as const) {
      it('isolates ' + stage + ' ' + mode + ' ' + purpose, () => {
        const child = databaseEnvironment(
          { ...settings, DB_CONNECTION_MODE: mode },
          stage,
          purpose,
        );
        const prefix = stage === 'test' ? 'TEST_' : '';
        const key =
          prefix + (purpose === 'runtime' ? '' : 'MIGRATION_') + 'DATABASE_URL';
        const url = validateUrl(child[key], stage, mode, purpose);
        const parsed = new URL(url);
        expect(parsed.host).toBe(
          mode === 'compose'
            ? prefix
              ? 'db-test:5432'
              : 'db:5432'
            : prefix
              ? '127.0.0.1:5433'
              : '127.0.0.1:5432',
        );
        expect(parsed.pathname).toBe(
          prefix ? '/codeverdict_test' : '/codeverdict',
        );
        expect(parsed.username).toBe(
          (prefix ? 'cv_test_' : 'cv_') +
            (purpose === 'runtime' ? 'app' : 'migrator'),
        );
        expect(child.DB_POOL_MAX).toBe(
          purpose === 'runtime' ? (prefix ? '2' : '5') : undefined,
        );
        expect(
          Object.keys(child).filter((k) => /PASSWORD|URL/.test(k)),
        ).toEqual([key]);
        expect(() =>
          validateUrl(
            url,
            stage,
            mode,
            purpose === 'runtime' ? 'migration' : 'runtime',
          ),
        ).toThrow();
        expect(() =>
          validateUrl(
            url,
            stage === 'test' ? 'development' : 'test',
            mode,
            purpose,
          ),
        ).toThrow();
        expect(() =>
          validateUrl(url, stage, mode === 'wsl' ? 'compose' : 'wsl', purpose),
        ).toThrow();
      });
    }
  }
}

it('rejects redirects, normalization, credentials and placeholders without disclosure', () => {
  for (const invalid of [
    undefined,
    '',
    'private-marker',
    local.replace('postgresql', 'https'),
    local.replace(marker, ''),
    local.replace(marker, 'REPLACE_ME'),
    local.replace('cv_app', 'codeverdict'),
    local.replace('cv_app', 'cv_migrator'),
    local.replace('127.0.0.1', 'localhost'),
    local.replace('5432', '5433'),
    local.replace('codeverdict', 'other'),
    local + '?host=other',
    local + '?schema=app',
    local + '#fragment',
    local + '\n',
    local.replace('127.0.0.1', '127.1'),
  ]) {
    expect(() => validateUrl(invalid, 'development', 'wsl', 'runtime')).toThrow(
      /^Invalid database configuration\.$/,
    );
  }
  expect(() => readDatabaseUrl(local)).toThrow();
  expect(() =>
    validateUrl(local, 'production' as never, 'wsl', 'runtime'),
  ).toThrow();
  expect(() =>
    validateUrl(local, 'development', 'wsl', 'bootstrap' as never),
  ).toThrow();
});

it('requires every credential, exact identity, mode and distinct secrets', () => {
  for (const key of Object.keys(settings)) {
    if (key === 'PORT') continue;
    expect(() => validateSettings({ ...settings, [key]: undefined })).toThrow();
    if (key.endsWith('_USER'))
      expect(() => validateSettings({ ...settings, [key]: 'other' })).toThrow();
    if (key.endsWith('_PASSWORD'))
      expect(() =>
        validateSettings({ ...settings, [key]: 'REPLACE_ME' }),
      ).toThrow();
  }
  for (const changes of [
    { TEST_POSTGRES_APP_PASSWORD: settings.POSTGRES_PASSWORD },
    { POSTGRES_APP_PASSWORD: settings.POSTGRES_MIGRATION_PASSWORD },
    { DB_CONNECTION_MODE: 'production' },
    { POSTGRES_DB: 'other' },
    { DATABASE_URL: local },
  ]) {
    expect(() => validateSettings({ ...settings, ...changes })).toThrow();
  }
});
it('bounds every pool and timeout as canonical positive decimal integers', () => {
  for (const key of Object.keys(settings).filter((k) => /MAX$|_MS$/.test(k))) {
    for (const value of ['', '0', '-1', '1.5', '1e2', '01', ' 1', '999999']) {
      expect(() => validateSettings({ ...settings, [key]: value })).toThrow();
    }
  }
});

import { scopedUrl } from '../src/config/database.ts';
it('rejects mixed credentials and libpq routing overrides', () => {
  const env = databaseEnvironment(settings, 'test', 'runtime');
  expect(scopedUrl(env, 'test', 'runtime') === env.TEST_DATABASE_URL).toBe(
    true,
  );
  for (const k of [
    'PGHOST',
    'DATABASE_URL',
    'TEST_POSTGRES_PASSWORD',
    'TEST_MIGRATION_DATABASE_URL',
    'ADMIN_SECRET',
  ])
    expect(() =>
      scopedUrl({ ...env, [k]: 'marker' }, 'test', 'runtime'),
    ).toThrow();
});
