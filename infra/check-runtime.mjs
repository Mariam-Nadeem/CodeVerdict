// Run via stdin in the runtime image without network, mounts or application secrets.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { configured } from './dist/ai/work.js';

assert.notEqual(process.getuid(), 0);
for (const path of ['src', 'tests', 'prisma', 'dist/db/demo.js', 'dist/db/persist.js', 'dist/db/seed.js'])
  assert.equal(existsSync(path), false, path);

for (const path of readdirSync('/app', { recursive: true, withFileTypes: true })) {
  if (!path.isFile()) continue;
  assert.doesNotMatch(path.name, /^(?:\.env(?:\..*)?|.*\.(?:key|p12|pfx)|id_rsa)$/i);
  const file = path.parentPath + '/' + path.name;
  let data = readFileSync(file, 'utf8');
  // dotenv documents multiline syntax with two abbreviated placeholders.
  if (/\/node_modules\/dotenv\/README(?:-es)?\.md$/.test(file)) {
    for (const body of ['\n...\nKh9NV...\n...\n', '\\nKh9NV...\\n'])
      data = data.replace('-----BEGIN RSA PRIVATE KEY-----' + body + '-----END RSA PRIVATE KEY-----', '');
  }
  if (/-----BEGIN [A-Z ]*PRIVATE KEY-----|Square of the difference|-1000 -1000/.test(data))
    throw new Error('Review runtime file ' + file);
}

assert.equal(configured(process.env), undefined);
const example = {
  NODE_ENV: 'development',
  AI_MODEL: 'offline',
  AI_KEY: 'synthetic-only',
  AI_ENDPOINT: 'https://provider.invalid/complete',
  AI_APPROVED_SHA256: 'a'.repeat(64),
};
assert.equal(configured(example)?.model, 'offline');
for (const override of [
  { AI_ENDPOINT: 'http://provider.invalid' },
  { AI_KEY: '' },
  { AI_MODEL: '' },
  { AI_APPROVED_SHA256: 'invalid' },
  { NODE_ENV: 'test' },
])
  assert.throws(() => configured({ ...example, ...override }));
console.log('Runtime artifact and offline AI configuration checks passed.');
