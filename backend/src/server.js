import { createApp } from './app.js';
import { connectDatabase } from './config/database.js';
import { env, assertProductionEnv } from './config/env.js';

/**
 * Boots HTTP server after Mongo connects.
 */
async function bootstrap() {
  assertProductionEnv();
  await connectDatabase();
  const app = createApp();
  app.listen(env.port, () => {
    console.log(`[server] Listening on http://localhost:${env.port}`);
    console.log(`[server] Client URL (CORS): ${env.clientUrl}`);
  });
}

bootstrap().catch((err) => {
  console.error('[server] Fatal startup error:', err);
  process.exit(1);
});
