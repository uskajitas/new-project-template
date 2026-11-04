import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { DEFAULT_THEME, mergeTheme, ThemeDoc } from './model';
import { applyTheme } from './apply';
import { api } from '../../api';

// Source of truth for the look. Order on boot: localStorage mirror (instant,
// no flash) -> /api/theme/public (shared per installation) -> live updates
// over the socket (any admin's change shows everywhere). Saving is debounced
// so sliders feel live without hammering the server.

export type ThemeScope = 'portal' | 'landing';
const lsKey = (scope: ThemeScope) =>
  scope === 'landing' ? 'look.theme.landing.v1' : 'look.theme.v1';

interface Ctx {
  scope: ThemeScope;
  theme: ThemeDoc;
  /** Live, unsaved change (slider drag). Applies immediately. */
  preview(next: ThemeDoc): void;
  /** Persist to the control plane (debounced). */
  save(next: ThemeDoc): void;
  reset(): void;
  /** Called by the socket layer when another admin saved. */
  receive(next: any, scope?: ThemeScope): void;
  dirty: boolean;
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
  const [dirty, setDirty] = useState(false);
  const timer = useRef<number | null>(null);
  const lastSaved = useRef<string>(JSON.stringify(theme));

  useEffect(() => {
    fetch(`/api/theme/public?scope=${scope}`)
      .then((r) => r.json())
      .then((d) => {
        if (d?.theme) {
          const t = mergeTheme(d.theme);
          lastSaved.current = JSON.stringify(t);
          setTheme(t);
          paint(t);
          writeMirror(scope, t);
        }
      })
      .catch(() => {});
  }, [scope]); // eslint-disable-line

  const preview = useCallback(
    (next: ThemeDoc) => {
      setTheme(next);
      paint(next);
      setDirty(JSON.stringify(next) !== lastSaved.current);
    },
    [scope],
  ); // eslint-disable-line
  const save = useCallback(
    (next: ThemeDoc) => {
      preview(next);
      if (timer.current) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => {
        const s = JSON.stringify(next);
        api
          .put(`/api/theme?scope=${scope}`, { theme: next })
          .then(() => {
            lastSaved.current = s;
            writeMirror(scope, next);
            setDirty(false);
          })
          .catch(console.error);
      }, 500);
    },
    [preview, scope],
  );
  const reset = useCallback(() => save(DEFAULT_THEME), [save]);
  const receive = useCallback(
    (raw: any, frameScope: ThemeScope = 'portal') => {
      if (frameScope !== scope) return;
      const t = mergeTheme(raw);
      const s = JSON.stringify(t);
      if (s === lastSaved.current) return;
      lastSaved.current = s;
      setTheme(t);
      paint(t);
      writeMirror(scope, t);
      setDirty(false);
    },
    [scope],
  ); // eslint-disable-line

  const value = useMemo(
    () => ({ scope, theme, preview, save, reset, receive, dirty }),
    [scope, theme, preview, save, reset, receive, dirty],
  );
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
