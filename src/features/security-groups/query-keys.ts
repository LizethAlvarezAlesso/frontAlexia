import type { GroupsQuery, PeopleQuery } from './api/securityGroups.repository';

/**
 * Llaves de React Query. Todo lo de un grupo cuelga de `group(id)`, así una mutación invalida
 * solo lo que afecta y un 403 permite descartar lo que la persona ya no puede ver.
 */
export const securityGroupsQueryKeys = {
  all: ['security-groups'] as const,
  lists: () => [...securityGroupsQueryKeys.all, 'list'] as const,
  list: (query: GroupsQuery) => [...securityGroupsQueryKeys.lists(), query] as const,
  catalogOptions: () => [...securityGroupsQueryKeys.all, 'catalog-options'] as const,
  userSearch: (search: string) => [...securityGroupsQueryKeys.all, 'user-search', search] as const,
  group: (groupId: number) => [...securityGroupsQueryKeys.all, 'group', groupId] as const,
  detail: (groupId: number) => [...securityGroupsQueryKeys.group(groupId), 'detail'] as const,
  catalog: (groupId: number) => [...securityGroupsQueryKeys.group(groupId), 'catalog'] as const,
  membersRoot: (groupId: number) => [...securityGroupsQueryKeys.group(groupId), 'members'] as const,
  members: (groupId: number, query: PeopleQuery) => [...securityGroupsQueryKeys.membersRoot(groupId), query] as const,
  adminsRoot: (groupId: number) => [...securityGroupsQueryKeys.group(groupId), 'admins'] as const,
  admins: (groupId: number, query: PeopleQuery) => [...securityGroupsQueryKeys.adminsRoot(groupId), query] as const,
  customRoles: (groupId: number) => [...securityGroupsQueryKeys.group(groupId), 'custom-roles'] as const,
  memberRoot: (groupId: number, userId: number) =>
    [...securityGroupsQueryKeys.group(groupId), 'member', userId] as const,
  memberAccess: (groupId: number, userId: number) =>
    [...securityGroupsQueryKeys.memberRoot(groupId, userId), 'access'] as const,
  memberPermissions: (groupId: number, userId: number) =>
    [...securityGroupsQueryKeys.memberRoot(groupId, userId), 'permissions'] as const,
  auditRoot: (groupId: number) => [...securityGroupsQueryKeys.group(groupId), 'audit'] as const,
  audit: (groupId: number, page: number, pageSize: number) =>
    [...securityGroupsQueryKeys.auditRoot(groupId), page, pageSize] as const,
};
