import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { Router } from 'express';
import multer from 'multer';
import sharp from 'sharp';
import { getDb } from './db';
import { emailOf, requireAdmin, requireUser } from './auth';

// THE LOOK, shared by every admin: one JSON document per scope (the portal and the landing page) in
// __PROJECT_DB___theme, every save kept in __PROJECT_DB___theme_history, uploaded backgrounds on disk under
// server/uploads, served at /api/assets. The same routes as uFleet's, so the Look panel is the same.
// The first start seeds uFleet's look (server/seed): __PROJECT_NAME__ begins with the same face.

const router = Router();

type Scope = 'portal' | 'landing';
const scopeOf = (q: any): Scope => (q?.scope === 'landing' ? 'landing' : 'portal');

export const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');
const SEED_DIR = path.join(__dirname, '..', 'seed');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

export async function initTheme(): Promise<void> {
  const db = getDb();
  await db.query(`
    CREATE TABLE IF NOT EXISTS __PROJECT_DB___theme (
      scope        TEXT PRIMARY KEY,
      value        JSONB NOT NULL,
      "updatedAt"  TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS __PROJECT_DB___theme_history (
      id        BIGSERIAL PRIMARY KEY,
      ts        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      by_email  TEXT NOT NULL DEFAULT '',
      kind      TEXT NOT NULL DEFAULT 'auto',
      label     TEXT,
      scope     TEXT NOT NULL DEFAULT 'portal',
      theme     JSONB NOT NULL
    );
  `);
  // The seeded look and its pictures, once: a scope already saved is never overwritten.
  for (const scope of ['portal', 'landing'] as Scope[]) {
    const file = path.join(SEED_DIR, `theme.${scope}.json`);
    if (!fs.existsSync(file)) continue;
    await db.query(
      `INSERT INTO __PROJECT_DB___theme (scope, value) VALUES ($1, $2) ON CONFLICT (scope) DO NOTHING`,
      [scope, fs.readFileSync(file, 'utf8')],
    );
  }
  const seedAssets = path.join(SEED_DIR, 'assets');
  if (fs.existsSync(seedAssets))
    for (const name of fs.readdirSync(seedAssets)) {
      const target = path.join(UPLOAD_DIR, name);
      if (!fs.existsSync(target)) fs.copyFileSync(path.join(seedAssets, name), target);
    }
}

/** The stored document for a scope; a landing without its own look inherits the portal's. */
async function readTheme(scope: Scope) {
  const q = `SELECT value, "updatedAt" FROM __PROJECT_DB___theme WHERE scope = $1`;
  let { rows } = await getDb().query(q, [scope]);
  const inherited = !rows[0] && scope === 'landing';
  if (inherited) ({ rows } = await getDb().query(q, ['portal']));
  return { theme: rows[0]?.value ?? null, updatedAt: rows[0]?.updatedAt ?? null, inherited };
}

const TYPES: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/avif': '.avif',
  'image/gif': '.gif',
  'video/mp4': '.mp4',
  'video/webm': '.webm',
};
const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (_req, file, cb) =>
      cb(
        null,
        `asset_${crypto.randomBytes(8).toString('hex')}${path.extname(file.originalname || '').toLowerCase() || TYPES[file.mimetype] || ''}`,
      ),
  }),
  limits: { fileSize: 80 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => cb(null, !!TYPES[file.mimetype]),
});

router.get('/theme/public', async (req, res) => {
  const r = await readTheme(scopeOf(req.query)).catch(() => null);
  res.json({ theme: r?.theme ?? null, inherited: r?.inherited ?? false });
});

router.get('/theme', requireUser, async (req, res) => {
  res.json(await readTheme(scopeOf(req.query)));
});

// Sliders save often: an admin's saves within a minute update one history row.
router.put('/theme', requireAdmin, async (req, res) => {
  const theme = req.body?.theme;
  if (!theme || typeof theme !== 'object') return res.status(400).json({ error: 'theme required' });
  const scope = scopeOf(req.query);
  const doc = JSON.stringify(theme);
  const email = emailOf(req) || '';
  const db = getDb();
  await db.query(
    `INSERT INTO __PROJECT_DB___theme (scope, value) VALUES ($1, $2)
     ON CONFLICT (scope) DO UPDATE SET value = EXCLUDED.value, "updatedAt" = NOW()`,
    [scope, doc],
  );
  const recent = await db.query(
    `SELECT id FROM __PROJECT_DB___theme_history
     WHERE kind = 'auto' AND scope = $2 AND by_email = $1 AND ts > NOW() - INTERVAL '60 seconds'
     ORDER BY id DESC LIMIT 1`,
    [email, scope],
  );
  if (recent.rows[0])
    await db.query(`UPDATE __PROJECT_DB___theme_history SET theme = $2, ts = NOW() WHERE id = $1`, [
      recent.rows[0].id,
      doc,
    ]);
  else
    await db.query(
      `INSERT INTO __PROJECT_DB___theme_history (by_email, kind, theme, scope) VALUES ($1, 'auto', $2, $3)`,
      [email, doc, scope],
    );
  res.json({ ok: true });
});

router.get('/theme/history', requireUser, async (req, res) => {
  const { rows } = await getDb().query(
    `SELECT id, ts, by_email AS "by", label, kind FROM __PROJECT_DB___theme_history
     WHERE scope = $1 ORDER BY id DESC LIMIT 100`,
    [scopeOf(req.query)],
  );
  res.json(rows);
});

router.get('/theme/history/:id', requireUser, async (req, res) => {
  const { rows } = await getDb().query(
    `SELECT id, ts, by_email AS "by", label, kind, theme FROM __PROJECT_DB___theme_history WHERE id = $1`,
    [req.params.id],
  );
  if (!rows[0]) return res.status(404).json({ error: 'not found' });
  res.json(rows[0]);
});

router.post('/theme/presets', requireAdmin, async (req, res) => {
  const { label, theme } = req.body || {};
  if (!label || !theme) return res.status(400).json({ error: 'label and theme required' });
  const { rows } = await getDb().query(
    `INSERT INTO __PROJECT_DB___theme_history (by_email, kind, label, theme, scope)
     VALUES ($1, 'preset', $2, $3, $4) RETURNING id, ts, by_email AS "by", label, kind`,
    [emailOf(req) || '', String(label).slice(0, 80), JSON.stringify(theme), scopeOf(req.query)],
  );
  res.status(201).json(rows[0]);
});

router.delete('/theme/history/:id', requireAdmin, async (req, res) => {
  const { rowCount } = await getDb().query(`DELETE FROM __PROJECT_DB___theme_history WHERE id = $1`, [
    req.params.id,
  ]);
  res.json({ ok: (rowCount ?? 0) > 0 });
});

// Images become WebP, at most 1920 px wide; GIFs and videos are kept as they are.
router.post('/assets', requireAdmin, upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'no file, or a type not allowed' });
  const kind = req.file.mimetype.startsWith('video/') ? 'video' : 'image';
  let filename = req.file.filename;
  let size = req.file.size;
  let width: number | undefined;
  let height: number | undefined;
  if (kind === 'image' && req.file.mimetype !== 'image/gif') {
    try {
      const src = path.join(UPLOAD_DIR, req.file.filename);
      const out = src.replace(/\.[a-z0-9]+$/i, '') + '.webp';
      const info = await sharp(src)
        .rotate()
        .resize({ width: 1920, withoutEnlargement: true })
        .webp({ quality: 74, effort: 5 })
        .toFile(out);
      if (out !== src) fs.unlinkSync(src);
      filename = path.basename(out);
      size = info.size;
      width = info.width;
      height = info.height;
    } catch (e: any) {
      console.warn('[assets] webp conversion failed, keeping original:', e?.message);
    }
  }
  res.status(201).json({
    url: `/api/assets/${filename}`,
    kind,
    size,
    width,
    height,
    name: req.file.originalname,
  });
});

router.get('/assets', requireUser, (_req, res) => {
  const files = fs
    .readdirSync(UPLOAD_DIR)
    .filter((f) => /^asset_[0-9a-f]+\./.test(f))
    .map((f) => {
      const st = fs.statSync(path.join(UPLOAD_DIR, f));
      return {
        url: `/api/assets/${f}`,
        kind: /\.(mp4|webm)$/i.test(f) ? 'video' : 'image',
        size: st.size,
        createdAt: st.mtime,
      };
    })
    .sort((a, b) => +b.createdAt - +a.createdAt);
  res.json(files);
});

router.delete('/assets/:file', requireAdmin, (req, res) => {
  const f = req.params.file;
  if (!/^asset_[0-9a-f]+\.[a-z0-9]+$/i.test(f)) return res.status(400).json({ error: 'bad name' });
  try {
    fs.unlinkSync(path.join(UPLOAD_DIR, f));
  } catch {
    return res.status(404).json({ error: 'not found' });
  }
  res.json({ ok: true });
});

export default router;
