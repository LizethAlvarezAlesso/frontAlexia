import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { PageParams } from '@shared/api';
import { clientsApi } from '../api/clients.api';
import { clientsQueryKeys } from '../query-keys';

export function useClients(params: PageParams) {
  return useQuery({
    queryKey: clientsQueryKeys.list(params),
    queryFn: ({ signal }) => clientsApi.list(params, signal),
    placeholderData: keepPreviousData, // la tabla no parpadea al cambiar de página
  });
}
