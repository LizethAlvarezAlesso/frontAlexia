import { useMutation, useQueryClient } from '@tanstack/react-query';
import { clientsApi } from '../api/clients.api';
import { clientsQueryKeys } from '../query-keys';
import type { ClientFormValues } from '../schemas/client.schema';

export function useUpdateClient() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: ClientFormValues }) => clientsApi.update(id, data),
    onSuccess: (client) => {
      void queryClient.invalidateQueries({ queryKey: clientsQueryKeys.lists() });
      queryClient.setQueryData(clientsQueryKeys.detail(client.id), client);
    },
  });
}
