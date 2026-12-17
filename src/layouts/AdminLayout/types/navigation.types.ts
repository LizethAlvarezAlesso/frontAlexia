import type { ReactNode } from 'react';
import type { Permission } from '@shared/lib';

export interface NavigationItem {
  id: string;
  label: string;
  icon: ReactNode;
  /** Ruta interna. Un elemento sin ruta solo agrupa a sus `children`. */
  path?: string;
  /** Se muestra solo si el usuario tiene TODOS estos permisos. */
  permissions?: readonly Permission[];
  children?: NavigationItem[];
  /** Posición dentro de su nivel. Sin valor, se respeta el orden del arreglo. */
  order?: number;
  /** `false` para módulos que aún no existen: se muestran como "Pronto". */
  enabled?: boolean;
  badge?: string | number;
}

export interface NavigationGroup {
  id: string;
  label: string;
  order?: number;
}

/** Elemento de primer nivel: indica a qué grupo pertenece. */
export interface NavigationRootItem extends NavigationItem {
  group: string;
}

/** Grupo listo para mostrar: filtrado por permisos y ordenado. */
export interface NavigationSection {
  id: string;
  label: string;
  items: NavigationItem[];
  /** Solo en secciones que son un módulo padre: el menú lateral la muestra como acordeón. */
  icon?: ReactNode;
}
