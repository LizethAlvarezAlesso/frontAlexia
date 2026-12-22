import { useEffect, useEffectEvent, useState } from 'react';

export const DEFAULT_DEBOUNCE_MS = 350;

interface DebouncedDraftOptions<Draft> {
  /** Valor aplicado, expresado como borrador (p. ej. el número como texto). */
  value: Draft;
  onCommit: (draft: Draft) => void;
  delayMs?: number;
  /** Equivalencia entre borradores: "1.0" y "1" no deben provocar otra petición. */
  isEqual?: (a: Draft, b: Draft) => boolean;
}

/**
 * Lo que el usuario escribe se ve al instante, pero se aplica tras una pausa.
 * Si el valor aplicado cambia desde fuera, el borrador se actualiza; si el cambio es el
 * eco de lo que acabamos de aplicar, se respeta lo que se haya seguido escribiendo.
 */
export function useDebouncedDraft<Draft>({
  value,
  onCommit,
  delayMs = DEFAULT_DEBOUNCE_MS,
  isEqual = Object.is,
}: DebouncedDraftOptions<Draft>) {
  const [draft, setDraft] = useState(() => value);
  const [previousValue, setPreviousValue] = useState(() => value);
  const [committed, setCommitted] = useState(() => value);

  if (!isEqual(value, previousValue)) {
    setPreviousValue(() => value);
    setCommitted(() => value);
    if (!isEqual(value, committed)) setDraft(() => value);
  }

  const isPending = !isEqual(draft, committed);

  const commit = (next: Draft) => {
    setDraft(() => next);
    setCommitted(() => next);
    onCommit(next);
  };

  const commitDraft = useEffectEvent(() => commit(draft));

  useEffect(() => {
    if (!isPending) return;
    const id = setTimeout(() => commitDraft(), delayMs);
    return () => clearTimeout(id);
  }, [draft, isPending, delayMs]);

  return {
    draft,
    setDraft: (next: Draft) => setDraft(() => next),
    /** Aplica sin esperar (limpiar, Enter). */
    commit,
  };
}
