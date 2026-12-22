import type { ModulesQuery } from './api/modules.repository';

export const modulesQueryKeys = {
  all: ['modules'] as const,
  lists: () => [...modulesQueryKeys.all, 'list'] as const,
  list: (query: ModulesQuery) => [...modulesQueryKeys.lists(), query] as const,
  /** Padres posibles del formulario. */
  parents: () => [...modulesQueryKeys.all, 'parents'] as const,
  /** Menú de la persona con sesión: cambia cuando se edita el catálogo. */
  navigation: (userId: number, permissions = '') =>
    [...modulesQueryKeys.all, 'navigation', userId, permissions] as const,
};
