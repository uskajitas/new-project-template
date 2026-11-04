import { Router } from 'express';

// The Google Fonts catalog (family + category), fetched from Google's own
// metadata feed and cached for a day. No API key needed.
const SOURCE = 'https://fonts.google.com/metadata/fonts';
const TTL_MS = 24 * 60 * 60 * 1000;

interface Entry {
  family: string;
  category: string;
}
let cache: { at: number; list: Entry[] } | null = null;
let inflight: Promise<Entry[]> | null = null;

async function fetchCatalog(): Promise<Entry[]> {
  const res = await fetch(SOURCE);
  if (!res.ok) throw new Error(`google fonts metadata: ${res.status}`);
  const text = (await res.text()).replace(/^\)\]\}'\n?/, '');
  const json = JSON.parse(text) as { familyMetadataList: { family: string; category: string }[] };
  return json.familyMetadataList.map((f) => ({ family: f.family, category: f.category }));
}

async function catalog(): Promise<Entry[]> {
  if (cache && Date.now() - cache.at < TTL_MS) return cache.list;
  if (!inflight) {
    inflight = fetchCatalog()
      .then((list) => {
        cache = { at: Date.now(), list };
        return list;
      })
      .finally(() => {
        inflight = null;
      });
  }
  try {
    return await inflight;
  } catch (e) {
    if (cache) return cache.list;
    throw e;
  }
}

const router = Router();

router.get('/fonts/google', async (_req, res, next) => {
  try {
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.json(await catalog());
  } catch (e) {
    next(e);
  }
});

export default router;
