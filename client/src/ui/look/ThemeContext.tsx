import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_THEME, mergeTheme, ThemeDoc } from './model';
import { applyTheme } from './apply';

// Where the look comes from. On boot: the localStorage mirror (instant, no flash), then
// /api/theme/public (shared per installation). The look is read only here.

export type ThemeScope = 'portal' | 'landing';
const lsKey = (scope: ThemeScope) =>
  scope === 'landing' ? 'look.theme.landing.v1' : 'look.theme.v1';

interface Ctx {
  scope: ThemeScope;
  theme: ThemeDoc;
}

const C = createContext<Ctx | null>(null);

function readMirror(scope: ThemeScope): ThemeDoc {
  try {
    const raw = localStorage.getItem(lsKey(scope));
    return raw ? mergeTheme(JSON.parse(raw)) : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}
function writeMirror(scope: ThemeScope, t: ThemeDoc) {
  try {
    localStorage.setItem(lsKey(scope), JSON.stringify(t));
  } catch {
    /* ignore */
  }
}

// The portal scope writes its variables on :root. Any other scope writes them
// on a wrapper around its own subtree, so two looks can live in one document
// (the landing page and the portal) without fighting over the same variables.
export const ThemeDocProvider: React.FC<{ scope?: ThemeScope; children: React.ReactNode }> = ({
  scope = 'portal',
  children,
}) => {
  const wrap = useRef<HTMLDivElement>(null);
  /** Writes the look on its scope; a scope whose wrapper is gone (the page was left) paints nothing. */
  const paint = (t: ThemeDoc) => {
    if (scope === 'portal') applyTheme(t);
    else if (wrap.current) applyTheme(t, wrap.current);
  };
  const [theme, setTheme] = useState<ThemeDoc>(() => {
    const t = readMirror(scope);
    if (scope === 'portal') applyTheme(t);
    return t;
  });
  useEffect(() => {
    if (scope !== 'portal') paint(theme);
  }); // eslint-disable-line

  useEffect(() => {
    fetch(`/api/theme/public?scope=${scope}`)
      .then((r) => r.json())
      .then((d) => {
        if (d?.theme) {
          const t = mergeTheme(d.theme);
          setTheme(t);
          paint(t);
          writeMirror(scope, t);
        }
      })
      .catch(() => {});
  }, [scope]); // eslint-disable-line

  const value = useMemo(() => ({ scope, theme }), [scope, theme]);
  if (scope === 'portal') return <C.Provider value={value}>{children}</C.Provider>;
  return (
    <C.Provider value={value}>
      <div ref={wrap} data-theme-scope={scope} style={{ display: 'contents' }}>
        {children}
      </div>
    </C.Provider>
  );
};

export function useThemeDoc(): Ctx {
  const v = useContext(C);
  if (!v) throw new Error('useThemeDoc must be inside <ThemeDocProvider>');
  return v;
}
