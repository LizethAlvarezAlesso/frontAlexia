import { skipToken, useQuery } from '@tanstack/react-query';
import { clientsApi } from '../api/clients.api';
import { clientsQueryKeys } from '../query-keys';

export function useClient(id: string | undefined) {
  return useQuery({
    queryKey: clientsQueryKeys.detail(id ?? ''),
    queryFn: id ? ({ signal }) => clientsApi.getById(id, signal) : skipToken,
  });
}
