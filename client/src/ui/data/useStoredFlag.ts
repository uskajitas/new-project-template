// A boolean that survives reloads, per browser. For collapsed panels and the like.
import { useCallback, useState } from 'react';

export function useStoredFlag(
  key: string,
  initial = false,
): [boolean, () => void, (v: boolean) => void] {
  const [v, setV] = useState<boolean>(() => {
    try {
      const s = localStorage.getItem(key);
      return s === null ? initial : s === '1';
    } catch {
      return initial;
    }
  });
  const set = useCallback(
    (n: boolean) => {
      setV(n);
      try {
        localStorage.setItem(key, n ? '1' : '0');
      } catch {
        /* private window */
      }
    },
    [key],
  );
  const toggle = useCallback(() => set(!v), [v, set]);
  return [v, toggle, set];
}
