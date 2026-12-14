import express from 'express';
import { routes } from './routes/index.ts';
import { notFound, handleError } from './middleware/errors.ts';

export const app = express();
app.disable('x-powered-by');
app.use('/api/v1', routes);
app.use(notFound);
app.use(handleError);
