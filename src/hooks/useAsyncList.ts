import { useEffect, useState } from 'react';

export const errorMessage = (e: unknown) => (e instanceof Error ? e.message : 'Error inesperado.');

// Carga una lista y expone recarga y manejo de errores.
export function useAsyncList<T>(load: () => Promise<T[]>, deps: unknown[] = []) {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let alive = true;
    setLoading(true);
    load()
      .then((r) => alive && (setItems(r), setError(null)))
      .catch((e) => alive && setError(errorMessage(e)))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick, ...deps]);
  return { items, loading, error, setError, reload: () => setTick((t) => t + 1) };
}
