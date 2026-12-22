import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { securityGroupsApi } from '../api/securityGroups.api';
import type { GroupsQuery, PeopleQuery } from '../api/securityGroups.repository';
import { securityGroupsQueryKeys as keys } from '../query-keys';

/**
 * Consultas del módulo. Cada pestaña llama a la suya solo cuando se muestra (`enabled`), así no
 * se piden datos que nadie ve. El backend decide qué grupos y datos devuelve.
 */

export const useSecurityGroups = (query: GroupsQuery) =>
  useQuery({
    queryKey: keys.list(query),
    queryFn: ({ signal }) => securityGroupsApi.list(query, signal),
    placeholderData: keepPreviousData,
  });

export const useSecurityGroup = (groupId: number) =>
  useQuery({
    queryKey: keys.detail(groupId),
    queryFn: ({ signal }) => securityGroupsApi.get(groupId, signal),
    enabled: groupId > 0,
  });

export const useGroupCatalog = (groupId: number, enabled = true) =>
  useQuery({
    queryKey: keys.catalog(groupId),
    queryFn: ({ signal }) => securityGroupsApi.catalog(groupId, signal),
    enabled: enabled && groupId > 0,
  });

/** Solo para TI (`security_groups:manage`): lo que cualquier catálogo puede contener. */
export const useCatalogOptions = (enabled: boolean) =>
  useQuery({
    queryKey: keys.catalogOptions(),
    queryFn: ({ signal }) => securityGroupsApi.catalogOptions(signal),
    enabled,
  });

export const useGroupMembers = (groupId: number, query: PeopleQuery, enabled = true) =>
  useQuery({
    queryKey: keys.members(groupId, query),
    queryFn: ({ signal }) => securityGroupsApi.members(groupId, query, signal),
    placeholderData: keepPreviousData,
    enabled: enabled && groupId > 0,
  });

export const useGroupAdmins = (groupId: number, query: PeopleQuery, enabled = true) =>
  useQuery({
    queryKey: keys.admins(groupId, query),
    queryFn: ({ signal }) => securityGroupsApi.admins(groupId, query, signal),
    placeholderData: keepPreviousData,
    enabled: enabled && groupId > 0,
  });

export const useCustomRoles = (groupId: number, enabled = true) =>
  useQuery({
    queryKey: keys.customRoles(groupId),
    queryFn: ({ signal }) => securityGroupsApi.customRoles(groupId, signal),
    enabled: enabled && groupId > 0,
  });

export const useMemberAccess = (groupId: number, userId: number | undefined) =>
  useQuery({
    queryKey: keys.memberAccess(groupId, userId ?? 0),
    queryFn: ({ signal }) => securityGroupsApi.memberAccess(groupId, userId ?? 0, signal),
    enabled: groupId > 0 && userId !== undefined,
  });

export const useMemberPermissions = (groupId: number, userId: number | undefined) =>
  useQuery({
    queryKey: keys.memberPermissions(groupId, userId ?? 0),
    queryFn: ({ signal }) => securityGroupsApi.memberPermissions(groupId, userId ?? 0, signal),
    enabled: groupId > 0 && userId !== undefined,
  });

export const useGroupAudit = (groupId: number, page: number, pageSize: number, enabled = true) =>
  useQuery({
    queryKey: keys.audit(groupId, page, pageSize),
    queryFn: ({ signal }) => securityGroupsApi.audit(groupId, { page, pageSize }, signal),
    placeholderData: keepPreviousData,
    enabled: enabled && groupId > 0,
  });

/** Búsqueda en el directorio global para incorporar personas (TI). */
export const useUserSearch = (search: string, enabled: boolean) =>
  useQuery({
    queryKey: keys.userSearch(search.trim()),
    queryFn: ({ signal }) => securityGroupsApi.searchUsers(search, signal),
    enabled,
    staleTime: 30_000,
  });
