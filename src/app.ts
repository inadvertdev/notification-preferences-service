import express from 'express';
import { preferencesRouter } from './routes/preferences.routes';
import { idempotencyMiddleware } from './middlewares/idempotency';

const app = express();
app.use(express.json());

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK' });
});

app.use(idempotencyMiddleware);
app.use('/', preferencesRouter);

app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('[GLOBAL ERROR]', err);
  res.status(500).json({ error: 'Internal Server Error' });
});

export { app };
