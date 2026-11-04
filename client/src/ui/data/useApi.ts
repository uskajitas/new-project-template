import { useCallback, useEffect, useState } from 'react';
import { api } from '../../api';
import { errMsg } from '@skin/components/primitives';

/** Loads one address when the part of the page that needs it appears (a tab loads only when opened); `reload` asks again. */
export function useApi<T>(path: string | null): {
  data: T | null;
  error: string | null;
  reload: () => void;
} {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!path) return;
    setError(null);
    api
      .get<T>(path)
      .then(setData)
      .catch((e) => setError(errMsg(e)));
  }, [path, n]);
  const reload = useCallback(() => setN((x) => x + 1), []);
  return { data, error, reload };
}
