import express from 'express';
import { routes } from './routes/index.ts';
import { notFound, handleError } from './middleware/errors.ts';

import { authRouter, type Auth } from './auth/router.ts';
export function createApp(auth?: Auth) {
  const app = express();
  app.disable('x-powered-by');
  app.use('/api/v1', routes);
  if (auth) app.use('/api/v1', authRouter(auth));
  app.use(notFound);
  app.use(handleError);
  return app;
}
export const app = createApp();
