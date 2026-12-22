import { useCallback, useLayoutEffect, useReducer, useRef, useState } from 'react';

interface ControllableStateOptions<Value, Meta extends unknown[]> {
  /** Si está definido, el padre es el dueño del estado. */
  value: Value | undefined;
  defaultValue: Value;
  onChange?: (value: Value, ...meta: Meta) => void;
}

/**
 * Estado que puede vivir dentro del componente o en el padre, sin duplicarlo:
 * en modo controlado `value` se lee siempre de las props y `set` solo notifica.
 *
 * `set` y `get` tienen identidad estable y ven los cambios del mismo evento, así que dos
 * operaciones seguidas no se pisan entre sí.
 */
export function useControllableState<Value, Meta extends unknown[] = []>({
  value,
  defaultValue,
  onChange,
}: ControllableStateOptions<Value, Meta>) {
  const [initialValue] = useState(() => defaultValue);
  const [internalValue, setInternalValue] = useState(() => defaultValue);
  const [, rerender] = useReducer((count: number) => count + 1, 0);

  const isControlled = value !== undefined;
  const current = isControlled ? value : internalValue;
  const latest = useRef({ current, isControlled, onChange });

  useLayoutEffect(() => {
    latest.current = { current, isControlled, onChange };
  });

  const get = useCallback(() => latest.current.current, []);

  const set = useCallback((next: Value, ...meta: Meta) => {
    const state = latest.current;
    if (Object.is(next, state.current)) return;
    latest.current = { ...state, current: next };
    // Controlado: el render posterior vuelve a alinear `latest` con las props si el padre rechaza el cambio.
    if (state.isControlled) rerender();
    else setInternalValue(() => next);
    state.onChange?.(next, ...meta);
  }, []);

  return { value: current, isControlled, initialValue, get, set };
}
