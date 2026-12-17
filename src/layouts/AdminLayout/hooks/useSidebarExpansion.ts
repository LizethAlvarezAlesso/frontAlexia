import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { useLocation } from 'react-router';

/**
 * Qué submenús del menú lateral están abiertos. Como solo puede haber uno abierto por nivel,
 * lo abierto es siempre una cadena de ids desde la raíz.
 */
export interface SidebarExpansion {
  /** `containsActive`: el submenú contiene la página actual (se usa mientras el usuario no elija). */
  isOpen: (ancestors: readonly string[], id: string, containsActive: boolean) => boolean;
  /** Abre el submenú (cerrando a sus hermanos) o lo cierra junto con sus descendientes. */
  toggle: (ancestors: readonly string[], id: string, isOpenNow: boolean) => void;
}

interface ManualChoice {
  /** Clave de la navegación en que se eligió: cambia en cada navegación, aunque se repita la ruta. */
  locationKey: string;
  chain: readonly string[];
}

/**
 * Estado local del menú, sin persistencia. Al cambiar de ruta se descarta la elección manual
 * y se abren los ancestros de la página actual; mientras no cambie, se respeta lo que el
 * usuario abrió o cerró (aunque cierre el submenú activo).
 */
export function useSidebarExpansionState(): SidebarExpansion {
  const { key: locationKey } = useLocation();
  const [manual, setManual] = useState<ManualChoice | null>(null);
  const chain = manual?.locationKey === locationKey ? manual.chain : null;

  const isOpen = useCallback(
    (ancestors: readonly string[], id: string, containsActive: boolean) =>
      chain === null
        ? containsActive
        : chain[ancestors.length] === id && ancestors.every((ancestor, index) => chain[index] === ancestor),
    [chain],
  );
  const toggle = useCallback(
    (ancestors: readonly string[], id: string, isOpenNow: boolean) =>
      setManual({ locationKey, chain: isOpenNow ? [...ancestors] : [...ancestors, id] }),
    [locationKey],
  );
  return useMemo(() => ({ isOpen, toggle }), [isOpen, toggle]);
}

/** Lo comparte el contenido del menú lateral con todos sus submenús. */
export const SidebarExpansionContext = createContext<SidebarExpansion | null>(null);

/** `isRoot`: no hay proveedor, así que este elemento debe compartir su estado con su subárbol. */
export function useSidebarExpansion(): { expansion: SidebarExpansion; isRoot: boolean } {
  const local = useSidebarExpansionState();
  const shared = useContext(SidebarExpansionContext);
  return { expansion: shared ?? local, isRoot: shared === null };
}
