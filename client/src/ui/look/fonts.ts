// Google Fonts load on demand, through a <link> per family. System families never load.

const NOT_GOOGLE = new Set([
  'system-ui',
  'segoe ui',
  'helvetica',
  'arial',
  'georgia',
  'times new roman',
  'consolas',
  'courier new',
  'sans-serif',
  'serif',
  'monospace',
  'ui-monospace',
  'inherit',
]);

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
