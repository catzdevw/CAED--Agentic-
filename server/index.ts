import path from 'node:path';
import express from 'express';
import { config, isProduction } from './config';
import { createApp } from './app';
import { store } from './db';
import { syncProjectsFromGitHub } from './services/projectSync';

async function start() {
  const app = createApp();

  if (isProduction) {
    const dist = path.resolve('dist');
    app.use(express.static(dist, { index: false, maxAge: '1h' }));
    app.get('*', (_request, response) => {
      response.sendFile(path.join(dist, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const server = app.listen(config.port, '0.0.0.0', () => {
    console.log(
      'KIKIAM Agentic Engineering Dashboard listening on http://0.0.0.0:' + config.port
    );
  });

  let syncTimer: NodeJS.Timeout | undefined;
  if (config.autoSyncGithub && config.githubToken) {
    const run = () =>
      syncProjectsFromGitHub().catch((error) => {
        console.error('Background GitHub sync failed:', error);
      });
    void run();
    syncTimer = setInterval(run, config.syncIntervalMs);
    syncTimer.unref();
  }

  const shutdown = () => {
    if (syncTimer) clearInterval(syncTimer);
    server.close(() => {
      store.close();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch((error) => {
  console.error(error);
  process.exit(1);
});
