import { createServer } from 'http';
import { createApp } from './app';
import { createSocketServer } from './socket';
import { SessionManager } from './whatsapp/SessionManager';
import { runMigrations } from './db/migrate';
import { config } from './config';

async function main() {
  runMigrations();

  const httpServer = createServer();
  const io = createSocketServer(httpServer);
  const sessionManager = new SessionManager(io);

  const app = createApp(sessionManager);
  httpServer.on('request', app);

  await sessionManager.restoreAllSessions();

  httpServer.listen(config.port, () => {
    console.log(`[Approcha] Backend running on http://localhost:${config.port}`);
  });
}

main().catch((err) => {
  console.error('[Approcha] Fatal error:', err);
  process.exit(1);
});
