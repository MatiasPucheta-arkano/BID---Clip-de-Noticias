import { useState } from 'react';
import { errorMessage } from './useAsyncList';

interface Options<T extends { id: string }, F> {
  empty: F;
  toForm: (item: T) => F;
  setError: (message: string | null) => void;
  // Se ejecuta después de cada operación exitosa (recargar lista, refrescar contexto, etc.).
  onChanged: () => void;
}

// Estado y flujo común de un ABM: alta/edición en modal, baja con confirmación y ejecución con manejo de errores.
export function useAbm<T extends { id: string }, F>({ empty, toForm, setError, onChanged }: Options<T, F>) {
  const [editing, setEditing] = useState<T | 'new' | null>(null);
  const [form, setForm] = useState<F>(empty);
  const [deleting, setDeleting] = useState<T | null>(null);

  const run = async (fn: () => Promise<unknown>) => {
    try {
      setError(null);
      await fn();
      onChanged();
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  const open = (item: T | 'new') => {
    setForm(item === 'new' ? empty : toForm(item));
    setEditing(item);
  };

  const close = () => setEditing(null);

  return { editing, form, setForm, deleting, setDeleting, run, open, close };
}
