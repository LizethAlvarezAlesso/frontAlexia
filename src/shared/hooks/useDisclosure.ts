import { useCallback, useState } from 'react';

/**
 * Abre/cierra modales, drawers o menús, opcionalmente con un dato asociado
 * (por ejemplo, el registro que se va a editar).
 */
export function useDisclosure<T = undefined>() {
  const [state, setState] = useState<{ open: boolean; data?: T }>({ open: false });

  const open = useCallback((data?: T) => setState({ open: true, data }), []);
  const close = useCallback(() => setState({ open: false }), []);

  return { isOpen: state.open, data: state.data, open, close };
}
