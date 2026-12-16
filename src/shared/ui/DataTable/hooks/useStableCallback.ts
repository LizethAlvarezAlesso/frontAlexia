import { useCallback, useLayoutEffect, useRef } from 'react';

/**
 * Función con identidad fija que siempre ejecuta la última versión de `callback`.
 * Permite que las filas memorizadas no se repinten aunque el consumidor pase funciones en línea.
 * Solo para eventos: no la llames durante el render.
 */
export function useStableCallback<Args extends unknown[], Result>(
  callback: (...args: Args) => Result,
): (...args: Args) => Result {
  const latest = useRef(callback);

  useLayoutEffect(() => {
    latest.current = callback;
  });

  return useCallback((...args: Args) => latest.current(...args), []);
}
