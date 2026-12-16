import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { usersApi } from '../api/users.api';
import type { UsersQuery } from '../api/users.repository';
import { usersQueryKeys } from '../query-keys';

export const useUsers = (query: UsersQuery) =>
  useQuery({
    queryKey: usersQueryKeys.list(query),
    queryFn: () => usersApi.list(query),
    placeholderData: keepPreviousData, // la tabla no parpadea al cambiar de página
  });
