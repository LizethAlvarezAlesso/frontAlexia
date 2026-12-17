export const permissionsQueryKeys = {
  all: ['permissions'] as const,
  catalog: () => [...permissionsQueryKeys.all, 'catalog'] as const,
  roleMatrix: () => [...permissionsQueryKeys.all, 'role-matrix'] as const,
  /** Depende de los permisos de quien pregunta. */
  grantable: (actorId: number) => [...permissionsQueryKeys.all, 'grantable', actorId] as const,
  userSearch: (search: string) => [...permissionsQueryKeys.all, 'user-search', search] as const,
  /** Incluye a quien pregunta: `grantable` depende de sus permisos. */
  userAccess: (actorId: number, userId: number) => [...permissionsQueryKeys.all, 'user', actorId, userId] as const,
};
