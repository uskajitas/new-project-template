import fs from 'node:fs';
import path from 'node:path';
import { Router } from 'express';
import { getDb } from './db';

// THE LOOK: one document per scope (the portal and the landing page) in __PROJECT_DB___theme, and its
// pictures under server/uploads, served at /api/assets. Both are seeded from server/seed on the
// first start, so every new project begins with the same Glassomorphic face.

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
  `);
  for (const scope of ['portal', 'landing'] as Scope[]) {
    const file = path.join(SEED_DIR, `theme.${scope}.json`);
    if (fs.existsSync(file))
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

async function readTheme(scope: Scope) {
  const { rows } = await getDb().query(`SELECT value FROM __PROJECT_DB___theme WHERE scope = $1`, [scope]);
  return rows[0]?.value ?? null;
}

const router = Router();

// Public: the landing page shows the look before sign-in. A landing without its own look has the
// portal's.
router.get('/theme/public', async (req, res, next) => {
  try {
    const scope = scopeOf(req.query);
    const own = await readTheme(scope);
    const theme = own ?? (scope === 'landing' ? await readTheme('portal') : null);
    res.json({ theme, inherited: !own && !!theme });
  } catch (e) {
    next(e);
  }
});

export default router;
