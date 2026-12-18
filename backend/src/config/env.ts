export type Settings = Record<string, string | undefined>;

export function readPort(value = '3000'): number {
  if (!/^[1-9]\d{0,4}$/.test(value) || Number(value) > 65535) {
    throw new Error('PORT must be an integer from 1 to 65535.');
  }
  return Number(value);
}

export function parseSettings(text: string): Settings {
  const settings: Settings = Object.create(null);
  for (const line of text.split(/\r?\n/)) {
    if (!line || line.startsWith('#')) continue;
    const match = /^([A-Z][A-Z0-9_]*)=(\S*)$/.exec(line);
    const key = match?.[1];
    if (!match || !key || Object.hasOwn(settings, key))
      throw new Error('Invalid or duplicate environment setting.');
    settings[key] = match[2];
  }
  return settings;
}

export { readDatabaseUrl } from './database.ts';
