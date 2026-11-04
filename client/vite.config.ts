import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { existsSync } from 'node:fs';
import { versionsPlugin } from '../../uwidget/client/src/versions/read_versions.mjs';
import { fileURLToPath } from 'node:url';

// __PROJECT_NAME__ — frontend dev server.
// Proxies /api/* to the backend so the client never hardcodes a base URL.
// The widget manager is uwidget's, never a copy: `@widget_manager` is uwidget's checkout beside this
// repo (C:/projects/uwidget here, F:/cloudflare/uwidget on the i7). Its files take React and
// styled-components from here, one copy of each.
const versions = fileURLToPath(new URL('../../uwidget/client/src/versions', import.meta.url));
const uwidgetComponents = fileURLToPath(new URL('../../uwidget/client/src/skins/glassomorphic/components', import.meta.url));
const widgetManager = fileURLToPath(
  new URL('../../uwidget/client/src/widget_manager', import.meta.url),
);
if (!existsSync(widgetManager))
  throw new Error(
    `The widget manager is uwidget's: check out uskajitas/uwidget beside __PROJECT_NAME__ (${widgetManager})`,
  );

export default defineConfig({
  // Versions for the top bar (uwidget's shared versions piece).
  plugins: [
    react(),
    versionsPlugin(import.meta.url, '__PROJECT_NAME__', [
      { name: 'uwidget', dir: '../../uwidget', url: 'https://uwidget.uskiano.com' },
    ]),
  ],
  resolve: {
    alias: { '@widget_manager': widgetManager, '@uwidget/versions': versions, '@uwidget/components': uwidgetComponents },
    dedupe: ['react', 'react-dom', 'styled-components'],
  },
  server: {
    port: __PROJECT_PORT_FRONTEND__,
    strictPort: true,
    host: 'localhost',
    allowedHosts: ['__PROJECT_DOMAIN__'],
    fs: { allow: ['.', widgetManager, versions] },
    proxy: {
      '/api': 'http://localhost:__PROJECT_PORT_BACKEND__',
    },
  },
});
