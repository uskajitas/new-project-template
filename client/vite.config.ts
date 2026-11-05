import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { existsSync } from 'node:fs';
import { versionsPlugin } from '../../uwidget/client/src/versions/read_versions.mjs';
import { fileURLToPath } from 'node:url';

// Login is uwidget's, never a copy (uwidget/docs/LOGIN.md).
const login = fileURLToPath(new URL('../../uwidget/client/src/login', import.meta.url));

// __PROJECT_NAME__ — frontend dev server.
// Proxies /api/* to the backend so the client never hardcodes a base URL.
// The widget manager is uwidget's, never a copy: `@widget_manager` is uwidget's checkout beside this
// repo (C:/projects/uwidget here, F:/cloudflare/uwidget on the i7). Its files take React and
// styled-components from here, one copy of each.
const versions = fileURLToPath(new URL('../../uwidget/client/src/versions', import.meta.url));
// The glass UI and the Look are uwidget's too (uwidget/docs/SHARED_SKIN.md): uhub holds no copy.
const skin = fileURLToPath(new URL('../../uwidget/client/src/skins/glassomorphic', import.meta.url));
const own = (file: string) => fileURLToPath(new URL(file, import.meta.url));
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
    alias: {
      '@login': login,
      '@widget_manager': widgetManager,
      '@uwidget/versions': versions,
      '@skin': skin,
      '@app/api': own('./src/api.ts'),
      '@app/UserContext': own('./src/auth/UserContext.tsx'),
      '@app/AuthContext': own('./src/auth/AuthContext.tsx'),
    },
    dedupe: ['firebase', 'react', 'react-dom', 'react-router-dom', 'styled-components', 'highlight.js'],
  },
  server: {
    port: __PROJECT_PORT_FRONTEND__,
    strictPort: true,
    host: 'localhost',
    allowedHosts: ['__PROJECT_DOMAIN__'],
    fs: { allow: [login, '.', widgetManager, versions, skin] },
    proxy: {
      '/api': 'http://localhost:__PROJECT_PORT_BACKEND__',
    },
  },
});
