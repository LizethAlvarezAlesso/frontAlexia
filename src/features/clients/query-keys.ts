import type { PageParams } from '@shared/api';

/** Llaves centralizadas: evitan errores al invalidar caché. */
export const clientsQueryKeys = {
  all: ['clients'] as const,
  lists: () => [...clientsQueryKeys.all, 'list'] as const,
  list: (params: PageParams) => [...clientsQueryKeys.lists(), params] as const,
  details: () => [...clientsQueryKeys.all, 'detail'] as const,
  detail: (id: string) => [...clientsQueryKeys.details(), id] as const,
};
