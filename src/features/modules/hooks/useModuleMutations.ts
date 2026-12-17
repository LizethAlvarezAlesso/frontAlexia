import { useMutation, useQueryClient } from '@tanstack/react-query';
import { modulesApi } from '../api/modules.api';
import type { ModuleChanges, ModuleInput } from '../api/modules.repository';
import { modulesQueryKeys } from '../query-keys';

/**
 * Un cambio en el catálogo puede mover filas, cambiar rutas de los hijos y modificar el menú:
 * se invalida todo lo del feature (listas, padres y menú) en vez de parchar la caché.
 */
function useInvalidateModules() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: modulesQueryKeys.all });
}

export function useCreateModule() {
  const invalidate = useInvalidateModules();
  return useMutation({ mutationFn: (input: ModuleInput) => modulesApi.create(input), onSuccess: invalidate });
}

export function useUpdateModule() {
  const invalidate = useInvalidateModules();
  return useMutation({
    mutationFn: ({ id, changes }: { id: number; changes: ModuleChanges }) => modulesApi.update(id, changes),
    onSuccess: invalidate,
  });
}

export function useDeleteModule() {
  const invalidate = useInvalidateModules();
  return useMutation({ mutationFn: (id: number) => modulesApi.remove(id), onSuccess: invalidate });
}
