import { useCallback, useEffect, useState } from 'react';
import { errMsg } from '@skin/components/primitives';

/** A repository read for the part of the page that needs it (docs/REPOSITORY.md): read again when
 *  `key` changes or on `reload`; `null` reads nothing. */
export function useRead<T>(
  key: string | null,
  read: () => Promise<T>,
): { data: T | null; error: string | null; reload: () => void } {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (key === null) return;
    let live = true;
    setError(null);
    read().then(
      (v) => live && setData(v),
      (e) => live && setError(errMsg(e)),
    );
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, n]);
  const reload = useCallback(() => setN((x) => x + 1), []);
  return { data, error, reload };
}
