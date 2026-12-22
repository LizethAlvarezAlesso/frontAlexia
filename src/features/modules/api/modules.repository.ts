import type { Paginated } from '@shared/api';
import type { TableQueryParams } from '@shared/ui';
import type { AppModule, ModuleIcon, ModuleType, NavigationEntry } from '../types';

export interface ModulesQuery extends TableQueryParams {
  search: string;
}

/** Lo que se envía al crear. Código y ruta los calcula el backend a partir del padre y la ruta. */
export interface ModuleInput {
  name: string;
  slug: string;
  type: ModuleType;
  parentId: number | null;
  icon: ModuleIcon | null;
  description: string | null;
  /** `null`: al final de su nivel. */
  sortOrder: number | null;
  isVisible: boolean;
  isActive: boolean;
}

/** Al editar, el tipo no cambia. */
export type ModuleChanges = Partial<Omit<ModuleInput, 'type' | 'sortOrder'>> & { sortOrder?: number };

export interface ModulesRepository {
  list(query: ModulesQuery, signal?: AbortSignal): Promise<Paginated<AppModule>>;
  /** Todos los módulos padre, para elegir dónde va un módulo. */
  listParents(signal?: AbortSignal): Promise<AppModule[]>;
  create(input: ModuleInput): Promise<AppModule>;
  update(id: number, changes: ModuleChanges): Promise<AppModule>;
  remove(id: number): Promise<void>;
  /** Menú de la persona con sesión, en orden y ya filtrado por permisos. */
  navigation(signal?: AbortSignal): Promise<NavigationEntry[]>;
}
