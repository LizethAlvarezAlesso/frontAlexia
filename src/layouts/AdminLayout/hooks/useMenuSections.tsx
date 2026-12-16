import { useMemo } from 'react';
import { ModuleIconGlyph, useNavigation } from '@features/modules';
import type { NavigationSection } from '../types/navigation.types';
import { buildNavigationFromCatalog } from '../utils/navigation.utils';

const NO_SECTIONS: NavigationSection[] = [];

/**
 * Menú lateral y buscador global, desde el catálogo de módulos del backend: ya llega filtrado
 * por permisos. Mientras carga (o si falla) el menú queda vacío; las rutas siguen protegidas.
 */
export function useMenuSections(): NavigationSection[] {
  const { data } = useNavigation();
  return useMemo(
    () => (data ? buildNavigationFromCatalog(data, (entry) => <ModuleIconGlyph icon={entry.icon} />) : NO_SECTIONS),
    [data],
  );
}
