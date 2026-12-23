import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import apiRoutes from '../routes/api.routes';

const app = express();
app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({ origin: process.env.FRONT_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json({ limit: '80kb' }));
app.use(cookieParser());
app.use(apiRoutes);
app.use((_req, res) => res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Маршрут не найден' } }));
app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  void _next;
  console.error('API error', error instanceof Error ? error.message : 'unknown');
  res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Не удалось выполнить запрос. Попробуйте ещё раз.' } });
});

export default app;
