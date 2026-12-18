import { createDatabase, checkConnection } from '../src/db/client.ts';
import { persistDemo } from '../src/db/persist.ts';
const test = process.env.NODE_ENV === 'test';
const db = createDatabase(test, 'migration');
try {
  await checkConnection(db, test, 'migration');
  const created = await persistDemo(db, process.env);
  console.log(
    created ? 'Private demo drafts created.' : 'Demo already present.',
  );
} catch {
  console.error('Demo seed failed.');
  process.exitCode = 1;
} finally {
  await db.$disconnect();
}
