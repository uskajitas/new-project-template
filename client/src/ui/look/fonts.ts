// Google Fonts, the xdesigner way: the catalog comes from the server's cached
// copy of Google's metadata feed (no key), families load on demand through a
// <link> per family, and previews load a small subset for the picker.

export type FontKind = 'sans-serif' | 'serif' | 'monospace' | 'display' | 'handwriting';
export interface FontDef {
  family: string;
  kind: FontKind;
  google?: boolean;
}

export const SYSTEM_FONTS: FontDef[] = [
  { family: 'system-ui', kind: 'sans-serif' },
  { family: 'Segoe UI', kind: 'sans-serif' },
  { family: 'Helvetica', kind: 'sans-serif' },
  { family: 'Arial', kind: 'sans-serif' },
  { family: 'Georgia', kind: 'serif' },
  { family: 'Times New Roman', kind: 'serif' },
  { family: 'Consolas', kind: 'monospace' },
  { family: 'Courier New', kind: 'monospace' },
];
const NOT_GOOGLE = new Set([
  ...SYSTEM_FONTS.map((f) => f.family.toLowerCase()),
  'sans-serif',
  'serif',
  'monospace',
  'ui-monospace',
  'inherit',
]);
const KIND_OF: Record<string, FontKind> = {
  'Sans Serif': 'sans-serif',
  Serif: 'serif',
  Monospace: 'monospace',
  Display: 'display',
  Handwriting: 'handwriting',
};

const CATALOG_KEY = 'look.gfonts.v1';
let catalog: FontDef[] | null = null;
let inflight: Promise<FontDef[]> | null = null;

export function googleCatalog(): Promise<FontDef[]> {
  if (catalog) return Promise.resolve(catalog);
  if (inflight) return inflight;
  try {
    const raw = localStorage.getItem(CATALOG_KEY);
    if (raw) {
      const { at, list } = JSON.parse(raw);
      if (Date.now() - at < 86400e3 && Array.isArray(list) && list.length) {
        catalog = list;
        return Promise.resolve(list);
      }
    }
  } catch {
    /* ignore */
  }
  inflight = fetch('/api/fonts/google')
    .then((r) => r.json())
    .then((rows: { family: string; category: string }[]) => {
      const list = rows.map((r) => ({
        family: r.family,
        kind: KIND_OF[r.category] ?? 'sans-serif',
        google: true as const,
      }));
      catalog = list;
      try {
        localStorage.setItem(CATALOG_KEY, JSON.stringify({ at: Date.now(), list }));
      } catch {
        /* ignore */
      }
      return list;
    })
    .finally(() => {
      inflight = null;
    });
  return inflight;
}

const loaded = new Set<string>();
export function loadGoogleFont(family: string, doc: Document = document): void {
  const name = (family || '').trim();
  if (!name || NOT_GOOGLE.has(name.toLowerCase()) || loaded.has(name)) return;
  loaded.add(name);
  const link = doc.createElement('link');
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(name).replace(/%20/g, '+')}:wght@400;500;600;700;800&display=swap`;
  doc.head.appendChild(link);
}

const previewed = new Set<string>();
export function loadPreview(family: string): void {
  const name = (family || '').trim();
  if (!name || NOT_GOOGLE.has(name.toLowerCase()) || previewed.has(name) || loaded.has(name))
    return;
  previewed.add(name);
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(name).replace(/%20/g, '+')}&text=${encodeURIComponent(name + 'Aa')}&display=swap`;
  document.head.appendChild(link);
}
