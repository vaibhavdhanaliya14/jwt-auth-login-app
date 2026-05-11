import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import routes from './routes/index.js';
import { errorMiddleware } from './middleware/error.middleware.js';
import { env } from './config/env.js';

/**
 * Express application factory — keeps HTTP setup testable/deployable separately from listen().
 */
export function createApp() {
  const app = express();

  app.disable('x-powered-by');

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  /**
   * CORS: whitelist client origin so cookies + Bearer headers work reliably.
   * `credentials: true` is required when the browser sends httpOnly cookies.
   */
  app.use(
    cors({
      origin: env.clientUrl,
      credentials: true,
      methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());

  app.use('/api', routes);

  app.use((_req, res) => {
    res.status(404).json({ success: false, message: 'Not found.' });
  });

  app.use(errorMiddleware);

  return app;
}
