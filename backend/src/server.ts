import { app } from './app.ts';
import { readPort } from './config/env.ts';

const port = readPort(process.env.PORT);
app.listen(port, '127.0.0.1', () => {
  console.log(`CodeVerdict listening on http://127.0.0.1:${port}`);
});
