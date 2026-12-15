import { defineConfig } from 'prisma/config';
import { scopedUrl } from './src/config/database.ts';

const stage = process.env.NODE_ENV === 'test' ? 'test' : 'development';
const offline = !Object.keys(process.env).some((k) =>
  /^(?:TEST_)?(?:PG|POSTGRES_|DATABASE_|MIGRATION_|ADMIN_SECRET|RUNTIME_SECRET)/i.test(
    k,
  ),
);
export default defineConfig({
  schema: 'prisma/schema.prisma',
  ...(!offline && {
    datasource: {
      url: scopedUrl(process.env, stage, 'migration') + '?schema=app',
    },
  }),
});
