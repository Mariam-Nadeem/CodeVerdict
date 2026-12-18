import { createDatabase, checkConnection } from '../src/db/client.ts';
import { seed } from '../src/db/seed.ts';
let db;
try {
  const test = process.env.NODE_ENV === 'test';
  db = createDatabase(test, 'migration');
  await checkConnection(db, test, 'migration');
  await seed(db, process.env);
  console.log('Essential seed completed.');
} catch {
  console.error('Essential seed failed.');
  process.exitCode = 1;
} finally {
  await db?.$disconnect();
}
