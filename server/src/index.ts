import path from 'node:path';
import dotenv from 'dotenv';
dotenv.config({ path: path.join(__dirname, '..', '.env') });

import express from 'express';
import cors from 'cors';
import { initDb } from './db';
import usersApi from './usersApi';
import trackingApi from './trackingApi';
import { accessGate } from './login/accessGate';
import { requireUser } from './auth';
import { versionRoute } from './version';
import { sourceDir, sourceFile, sourceFind, sourceParts, sourceStats } from './source';
import theme, { initTheme, UPLOAD_DIR } from './theme';
import fonts from './fonts';

const PORT = parseInt(process.env.PORT || '__PROJECT_PORT_BACKEND__', 10);

const app = express();

// Public, any origin, before CORS and sign-in: the version this server runs.
app.get('/api/version', versionRoute('__PROJECT_NAME__'));

// CORS — only the configured client origins may hit /api/*.
const origins = (process.env.CLIENT_ORIGIN_URL || '')
  .split(',').map((s) => s.trim()).filter(Boolean);
app.use(cors({
  origin: (origin, cb) => {
    if (!origin) return cb(null, true);            // curl, server-to-server
    if (origins.includes(origin)) return cb(null, true);
    return cb(new Error(`CORS blocked: ${origin}`));
  },
  credentials: true,
}));

app.use(express.json({ limit: '8mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, project: '__PROJECT_NAME__', ts: new Date().toISOString() });
});

// The look's pictures are public (the landing page shows them before sign-in).
app.use('/api/assets', express.static(UPLOAD_DIR, { maxAge: '30d', immutable: true, index: false }));

app.use('/api', accessGate({ publicPaths: [/^\/health$/, /^\/track\/pageview$/, /^\/theme\/public$/, /^\/fonts\/google$/] }));
app.use('/api', usersApi);
app.use('/api', trackingApi);
app.use('/api', theme);
app.use('/api', fonts);

// The Source code pages (Docs in the menu).
app.get('/api/source/dir', requireUser, (req, res) => res.json(sourceDir(String(req.query.path || ''))));
app.get('/api/source/find', requireUser, (req, res) => res.json(sourceFind(String(req.query.q || ''))));
app.get('/api/source/stats', requireUser, (_req, res) => res.json(sourceStats()));
app.get('/api/source/parts', requireUser, (_req, res) => res.json(sourceParts()));
app.get('/api/source/file', requireUser, (req, res) => {
  const f = sourceFile(String(req.query.path || ''));
  if (!f) return res.status(404).json({ error: 'no such file' });
  res.json(f);
});

// Global error handler — never crash the process on a route error.
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[err]', err);
  res.status(err.status || 500).json({ error: err.message || 'internal error' });
});

async function main() {
  await initDb();
  await initTheme();
  app.listen(PORT, () => {
    console.log(`__PROJECT_NAME__ API listening on http://localhost:${PORT}`);
  });
}

main().catch((e) => {
  console.error('Failed to start:', e);
  process.exit(1);
});
