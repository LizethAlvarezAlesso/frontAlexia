import type { ModuleIcon } from './icons';

export type { ModuleIcon } from './icons';

/** `GROUP` agrupa otros módulos y no tiene pantalla; `PAGE` es una pantalla. */
export type ModuleType = 'GROUP' | 'PAGE';

/** Cómo lo nombra la interfaz: un padre, una pantalla suelta o una pantalla dentro de un padre. */
export type ModuleKind = 'parent' | 'single' | 'child';

/** Un módulo del catálogo (`config.modules`), tal como lo administra la pantalla de módulos. */
export interface AppModule {
  id: string;
  parentId: string | null;
  parentName: string | null;
  code: string;
  /** Parte de la ruta que agrega este módulo: `roles` en `/configuracion/roles`. */
  slug: string;
  name: string;
  description: string | null;
  type: ModuleType;
  /** Ruta completa de la pantalla. Los padres no tienen. */
  route: string | null;
  icon: ModuleIcon | null;
  sortOrder: number;
  /** 1 en el primer nivel. */
  depth: number;
  childrenCount: number;
  isVisible: boolean;
  isActive: boolean;
  /** Viene con la plataforma: no se mueve ni se elimina. */
  isSystem: boolean;
}

/** Una entrada del menú de la persona con sesión (ya filtrado por el backend). */
export interface NavigationEntry {
  id: string;
  parentId: string | null;
  code: string;
  name: string;
  type: ModuleType;
  route: string | null;
  icon: ModuleIcon | null;
}
