import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config';
import { createRouter } from './routes';
import { errorHandler } from './middleware/errorHandler';
import { SessionManager } from './whatsapp/SessionManager';

export function createApp(sessionManager: SessionManager) {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: config.corsOrigin }));
  app.use(express.json());

  app.use('/api', createRouter(sessionManager));

  app.use(errorHandler);

  return app;
}
