import { lstatSync } from 'node:fs';
import { join } from 'node:path';
import {
  generate,
  privateSettings,
  root,
  run,
  validateBase,
} from './init-env.mjs';

function legacyBase(base) {
  for (const prefix of ['', 'TEST_']) {
    const key = prefix + 'DATABASE_URL';
    const name = prefix ? 'codeverdict_test' : 'codeverdict';
    const port = prefix ? '5433' : '5432';
    const expected =
      'postgresql://' +
      name +
      ':' +
      base[prefix + 'POSTGRES_PASSWORD'] +
      '@127.0.0.1:' +
      port +
      '/' +
      name;
    if (base[key] !== expected) throw new Error('Invalid legacy connection.');
    delete base[key];
  }
  if (
    Object.keys(base).length !== 6 ||
    ![
      'PORT',
      'POSTGRES_USER',
      'POSTGRES_PASSWORD',
      'POSTGRES_DB',
      'TEST_POSTGRES_USER',
      'TEST_POSTGRES_PASSWORD',
    ].every((key) => Object.hasOwn(base, key))
  )
    throw new Error('Unexpected legacy configuration.');
  return base;
}

export function extend(directory) {
  generate(directory, legacyBase(privateSettings(join(directory, '.env'))));
}

export function loadSettings(directory) {
  const base = privateSettings(join(directory, '.env'));
  if ('DATABASE_URL' in base || 'TEST_DATABASE_URL' in base) {
    const original = legacyBase(base);
    const supplement = privateSettings(join(directory, '.env.roles'));
    for (const key of Object.keys(original))
      if (key in supplement) throw new Error('Conflicting settings.');
    const settings = { ...original, ...supplement };
    validateBase(settings);
    return settings;
  }
  if (lstatSync(join(directory, '.env.roles'), { throwIfNoEntry: false }))
    throw new Error('Conflicting files.');
  validateBase(base);
  return base;
}

if (import.meta.main) run(() => extend(root));
