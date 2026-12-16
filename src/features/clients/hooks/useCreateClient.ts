import { useMutation, useQueryClient } from '@tanstack/react-query';
import { clientsApi } from '../api/clients.api';
import { clientsQueryKeys } from '../query-keys';
import type { ClientFormValues } from '../schemas/client.schema';

export function useCreateClient() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: ClientFormValues) => clientsApi.create(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: clientsQueryKeys.lists() }),
  });
}
