import type { UsersQuery } from './api/users.repository';

export const usersQueryKeys = {
  all: ['users'] as const,
  lists: () => [...usersQueryKeys.all, 'list'] as const,
  list: (query: UsersQuery) => [...usersQueryKeys.lists(), query] as const,
  roleAccess: (id: number) => [...usersQueryKeys.all, 'role-access', id] as const,
};
