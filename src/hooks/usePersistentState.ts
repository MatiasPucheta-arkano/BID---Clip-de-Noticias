import { useEffect, useState } from 'react';

const PREFIX = 'bid.';

function read<T>(key: string, initial: T): T {
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    return raw === null ? initial : (JSON.parse(raw) as T);
  } catch {
    return initial;
  }
}

// Como useState, pero conserva el valor en localStorage para sobrevivir a una recarga.
export function usePersistentState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => read(key, initial));
  useEffect(() => {
    try {
      window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch {
      // Almacenamiento no disponible: el valor queda solo en memoria.
    }
  }, [key, value]);
  return [value, setValue] as const;
}
