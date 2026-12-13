import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import type { Db } from './db';
import { errorHandler } from './middleware/errorHandler';
import { authRoutes } from './routes/auth';
import { bookingRoutes } from './routes/bookings';
import { eventRoutes } from './routes/events';

/** Everything the app depends on is injected, which keeps it testable. */
export interface AppDeps {
  db: Db;
  clock: () => Date;
  jwtSecret: string;
}

export function createApp(deps: AppDeps) {
  const app = express();
  app.use(helmet(), cors(), express.json({ limit: '10kb' }));
  app.use('/api/auth', authRoutes(deps));
  app.use('/api/events', eventRoutes(deps));
  app.use('/api/bookings', bookingRoutes(deps));
  app.use((_req, res) => { res.status(404).json({ error: 'Route not found' }); });
  app.use(errorHandler);
  return app;
}
