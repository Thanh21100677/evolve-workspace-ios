import fs from 'node:fs';
import path from 'node:path';
import cors from 'cors';
import express from 'express';
import swaggerUi from 'swagger-ui-express';
import { errorHandler } from './middleware/error';
import { authRouter } from './routes/auth';
import { commentsRouter } from './routes/comments';
import { docsRouter } from './routes/docs';
import { healthRouter } from './routes/health';
import { issuesRouter } from './routes/issues';
import { labelsRouter } from './routes/labels';
import { notificationsRouter } from './routes/notifications';
import { projectsRouter } from './routes/projects';
import { openApiSpec } from './routes/swagger';
import { viewsRouter } from './routes/views';
import { workspacesRouter } from './routes/workspaces';

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: true,
      credentials: true,
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Workspace-Id'],
    }),
  );

  app.use(express.json({ limit: '5mb' }));

  app.use('/api', healthRouter);
  app.use('/api/docs-ui', swaggerUi.serve, swaggerUi.setup(openApiSpec));
  app.get('/api/openapi.json', (_req, res) => res.json(openApiSpec));

  app.use('/api/auth', authRouter);
  app.use('/api/workspaces', workspacesRouter);
  app.use('/api/projects', projectsRouter);
  app.use('/api/issues', issuesRouter);
  app.use('/api/labels', labelsRouter);
  app.use('/api/docs', docsRouter);
  app.use('/api/comments', commentsRouter);
  app.use('/api/notifications', notificationsRouter);
  app.use('/api/views', viewsRouter);

  // Serve built web SPA if present (single-server production / LAN demo mode!)
  const webDist = path.resolve(__dirname, '../../web/dist');
  if (fs.existsSync(webDist)) {
    app.use(express.static(webDist, { dotfiles: 'allow' }));
    app.use((req, res, next) => {
      if (req.method !== 'GET' || req.path.startsWith('/api')) {
        next();
        return;
      }
      res.sendFile('index.html', { root: webDist, dotfiles: 'allow' });
    });
  }

  app.use(errorHandler);
  return app;
}
