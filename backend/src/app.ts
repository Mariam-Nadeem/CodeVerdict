import express from 'express';
import { routes } from './routes/index.ts';
import { notFound, handleError } from './middleware/errors.ts';

import { authRouter, type Auth } from './auth/router.ts';
export function createApp(auth?: Auth) {
  const app = express();
  app.disable('x-powered-by');
  const diagnostics = auth?.diagnostics;
  if (diagnostics)
    app.get('/api/v1/health', async (_req, res) => {
      const { database, queue, runner } = await diagnostics();
      const status =
        database === 'down'
          ? 'unavailable'
          : queue === 'down' || runner === 'down'
            ? 'degraded'
            : 'ok';
      res
        .set('Cache-Control', 'no-store')
        .status(database === 'down' ? 503 : 200)
        .json({ status, database, queue, runner });
    });
  app.use('/api/v1', routes);
  if (auth) app.use('/api/v1', authRouter(auth));
  app.use(notFound);
  app.use(handleError);
  return app;
}
export const app = createApp();
