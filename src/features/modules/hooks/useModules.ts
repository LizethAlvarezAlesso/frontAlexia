import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { modulesApi } from '../api/modules.api';
import type { ModulesQuery } from '../api/modules.repository';
import { modulesQueryKeys } from '../query-keys';

export const useModules = (query: ModulesQuery) =>
  useQuery({
    queryKey: modulesQueryKeys.list(query),
    queryFn: ({ signal }) => modulesApi.list(query, signal),
    placeholderData: keepPreviousData, // la tabla no parpadea al cambiar de página
  });

/** Módulos padre para el formulario. Solo se piden mientras el formulario está abierto. */
export const useModuleParents = (enabled: boolean) =>
  useQuery({
    queryKey: modulesQueryKeys.parents(),
    queryFn: ({ signal }) => modulesApi.listParents(signal),
    enabled,
  });
