import { createDatabase, checkConnection } from '../src/db/client.ts';
let db;
try {
  db = createDatabase(true, 'migration');
  await checkConnection(db, true, 'migration');
  console.log('Test migration identity verified.');
} catch {
  console.error('Migration identity check failed.');
  process.exitCode = 1;
} finally {
  await db?.$disconnect().catch(() => {
    process.exitCode = 1;
  });
}
