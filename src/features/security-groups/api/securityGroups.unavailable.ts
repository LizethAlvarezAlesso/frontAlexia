import { IntegrationPendingError } from '@shared/api';
import type { SecurityGroupsRepository } from './securityGroups.repository';

/**
 * Con VITE_USE_MOCKS=true no hay backend: los grupos de seguridad no se simulan (sus reglas de
 * autorización viven en PostgreSQL). Cada llamada indica que hace falta el backend real.
 */
const unavailable = () => Promise.reject(new IntegrationPendingError('Grupos de seguridad'));

export const securityGroupsUnavailable: SecurityGroupsRepository = {
  list: unavailable,
  get: unavailable,
  create: unavailable,
  update: unavailable,
  catalog: unavailable,
  catalogOptions: unavailable,
  setCatalog: unavailable,
  members: unavailable,
  addMember: unavailable,
  removeMember: unavailable,
  createMemberAccount: unavailable,
  searchUsers: unavailable,
  admins: unavailable,
  setAdmin: unavailable,
  removeAdmin: unavailable,
  customRoles: unavailable,
  createCustomRole: unavailable,
  updateCustomRole: unavailable,
  memberAccess: unavailable,
  memberPermissions: unavailable,
  setMemberRoles: unavailable,
  setMemberException: unavailable,
  removeMemberException: unavailable,
  audit: unavailable,
};
