import type { Settings } from './env.ts';

type Stage = 'development' | 'test';
type Mode = 'compose' | 'wsl';
type Purpose = 'runtime' | 'migration';
const identities = {
  development: {
    runtime: 'cv_app',
    migration: 'cv_migrator',
    bootstrap: 'codeverdict',
  },
  test: {
    runtime: 'cv_test_app',
    migration: 'cv_test_migrator',
    bootstrap: 'codeverdict_test',
  },
};
const limits = {
  DB_POOL_MAX: 20,
  TEST_DB_POOL_MAX: 10,
  DB_CONNECT_TIMEOUT_MS: 30000,
  DB_STATEMENT_TIMEOUT_MS: 60000,
  DB_IDLE_TIMEOUT_MS: 120000,
  DB_HEALTH_TIMEOUT_MS: 5000,
  DB_HEALTH_TTL_MS: 5000,
  SHUTDOWN_TIMEOUT_MS: 60000,
  DB_STARTUP_RETRY_MS: 60000,
};
function requireValid(ok: unknown): asserts ok {
  if (!ok) throw new Error('Invalid database configuration.');
}
function target(stage: Stage, mode: Mode) {
  requireValid(stage === 'development' || stage === 'test');
  requireValid(mode === 'wsl' || mode === 'compose');
  const test = stage === 'test';
  const host =
    mode === 'compose'
      ? test
        ? 'db-test:5432'
        : 'db:5432'
      : test
        ? '127.0.0.1:5433'
        : '127.0.0.1:5432';
  return host + '/' + identities[stage].bootstrap;
}
function password(value: string | undefined): string {
  requireValid(value && /^[a-f0-9]{64}$/.test(value));
  return value;
}
export function validateUrl(
  value: string | undefined,
  stage: Stage,
  mode: Mode,
  purpose: Purpose,
) {
  const destination = target(stage, mode);
  requireValid(purpose === 'runtime' || purpose === 'migration');
  requireValid(value && URL.canParse(value));
  const parsed = new URL(value);
  const expected =
    'postgresql://' +
    identities[stage][purpose] +
    ':' +
    password(parsed.password) +
    '@' +
    destination;
  requireValid(value === expected);
  return value;
}

// Existing Prisma adapter entry point. Only local restricted logins are valid.
export function readDatabaseUrl(value: string | undefined, test = false) {
  requireValid(
    typeof test === 'boolean' &&
      process.env.NODE_ENV === (test ? 'test' : 'development'),
  );
  return validateUrl(value, test ? 'test' : 'development', 'wsl', 'runtime');
}

export function validateSettings(settings: Settings) {
  const mode = settings.DB_CONNECTION_MODE;
  requireValid(mode === 'wsl' || mode === 'compose');
  const keys = new Set([
    'PORT',
    'POSTGRES_DB',
    'DB_CONNECTION_MODE',
    ...Object.keys(limits),
  ]);
  requireValid(settings.POSTGRES_DB === 'codeverdict');
  for (const [key, max] of Object.entries(limits)) {
    const raw = settings[key];
    requireValid(raw && /^[1-9]\d{0,5}$/.test(raw) && Number(raw) <= max);
  }
  const secrets = new Set<string>();
  for (const stage of ['development', 'test'] as const) {
    const prefix = stage === 'test' ? 'TEST_' : '';
    for (const role of ['bootstrap', 'migration', 'runtime'] as const) {
      const base =
        prefix +
        'POSTGRES_' +
        (role === 'bootstrap'
          ? ''
          : role === 'migration'
            ? 'MIGRATION_'
            : 'APP_');
      keys.add(base + 'USER').add(base + 'PASSWORD');
      requireValid(settings[base + 'USER'] === identities[stage][role]);
      const secret = password(settings[base + 'PASSWORD']);
      requireValid(!secrets.has(secret));
      secrets.add(secret);
    }
  }
  requireValid(Object.keys(settings).every((key) => keys.has(key)));
  return mode;
}

export function databaseEnvironment(
  settings: Settings,
  stage: Stage,
  purpose: Purpose,
): Settings {
  const mode = validateSettings(settings);
  const destination = target(stage, mode);
  requireValid(purpose === 'runtime' || purpose === 'migration');
  const prefix = stage === 'test' ? 'TEST_' : '';
  const role = purpose === 'runtime' ? 'APP' : 'MIGRATION';
  const secret = password(settings[prefix + 'POSTGRES_' + role + '_PASSWORD']);
  const url =
    'postgresql://' +
    identities[stage][purpose] +
    ':' +
    secret +
    '@' +
    destination;
  const key =
    prefix + (purpose === 'migration' ? 'MIGRATION_' : '') + 'DATABASE_URL';
  const child: Settings = {
    NODE_ENV: stage,
    DB_CONNECTION_MODE: mode,
    [key]: validateUrl(url, stage, mode, purpose),
  };
  if (purpose === 'runtime') {
    for (const name of Object.keys(limits))
      if (name !== 'TEST_DB_POOL_MAX') child[name] = settings[name];
    child.DB_POOL_MAX = settings[prefix + 'DB_POOL_MAX'];
  }
  return child;
}

export function scopedUrl(env: Settings, stage: Stage, purpose: Purpose) {
  const mode = env.DB_CONNECTION_MODE;
  requireValid(
    env.NODE_ENV === stage && (mode === 'wsl' || mode === 'compose'),
  );
  const key =
    (stage === 'test' ? 'TEST_' : '') +
    (purpose === 'migration' ? 'MIGRATION_' : '') +
    'DATABASE_URL';
  requireValid(
    !Object.keys(env).some(
      (k) =>
        k !== key &&
        /^(?:TEST_)?(?:PG|POSTGRES_|DATABASE_|MIGRATION_|ADMIN_SECRET|RUNTIME_SECRET)/i.test(
          k,
        ),
    ),
  );
  return validateUrl(env[key], stage, mode, purpose);
}

export function runtimeLimits(env: Settings) {
  const result = {} as Record<
    Exclude<keyof typeof limits, 'TEST_DB_POOL_MAX'>,
    number
  >;
  for (const key of Object.keys(limits) as (keyof typeof limits)[]) {
    if (key === 'TEST_DB_POOL_MAX') continue;
    const raw = env[key];
    const max =
      key === 'DB_POOL_MAX' && env.NODE_ENV === 'test'
        ? limits.TEST_DB_POOL_MAX
        : limits[key];
    requireValid(raw && /^[1-9]\d{0,5}$/.test(raw) && Number(raw) <= max);
    result[key] = Number(raw);
  }
  return result;
}
