import assert from 'node:assert/strict';
import { createDatabase, checkConnection } from '../src/db/client.ts';
let db;
try {
  const purpose = process.argv[2] === 'runtime' ? 'runtime' : 'migration';
  db = createDatabase(true, purpose);
  if (process.argv[3] === 'reject') {
    if (purpose !== 'runtime') throw new Error('Unexpected identity check.');
    await assert.rejects(checkConnection(db, true, purpose), {
      message: 'Database identity rejected.',
    });
    console.log(
      'Test runtime identity correctly rejected the previous schema.',
    );
  } else {
    await checkConnection(db, true, purpose);
    console.log(`Test ${purpose} identity verified.`);
  }
} catch {
  console.error('Database identity check failed.');
  process.exitCode = 1;
} finally {
  await db?.$disconnect().catch(() => {
    process.exitCode = 1;
  });
}
