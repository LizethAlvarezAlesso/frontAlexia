import { useCallback, useState } from 'react';

function read<T>(key: string, isValid: (value: unknown) => value is T): T | null {
  try {
    const raw = localStorage.getItem(key);
    const value: unknown = raw === null ? null : JSON.parse(raw);
    return isValid(value) ? value : null;
  } catch {
    return null;
  }
}

/**
 * Preferencia visual guardada en el navegador; `null` si el usuario aún no eligió.
 * Solo para datos NO sensibles: nunca guardes aquí sesión, permisos ni datos personales.
 */
export function usePersistentState<T>(key: string, isValid: (value: unknown) => value is T) {
  const [value, setValue] = useState<T | null>(() => read(key, isValid));

  const update = useCallback(
    (next: T) => {
      setValue(() => next);
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        /* almacenamiento no disponible: la preferencia dura lo que dure la página */
      }
    },
    [key],
  );

  return [value, update] as const;
}
