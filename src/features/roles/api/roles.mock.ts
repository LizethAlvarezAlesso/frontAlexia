import { ApiError, simulateLatency } from '@shared/api';
import { normalizeText } from '@shared/lib';
import type { PermissionOption, Role, RoleDetail } from '../types';
import type { RolesRepository } from './roles.repository';

/** Catálogo de demostración: módulos y acciones como los del backend. */
const MODULES: [code: string, name: string, actions: [string, string][]][] = [
  ['dashboard', 'Inicio', [['access', 'Acceder']]],
  ['admin.users', 'Usuarios', [['access', 'Acceder'], ['read', 'Consultar'], ['create', 'Crear'], ['update', 'Editar']]],
  ['admin.roles', 'Roles', [['access', 'Acceder'], ['read', 'Consultar'], ['manage', 'Administrar']]],
  ['admin.modules', 'Módulos', [['access', 'Acceder'], ['read', 'Consultar'], ['manage', 'Administrar']]],
  ['admin.audit', 'Auditoría', [['access', 'Acceder'], ['read', 'Consultar']]],
];

const CATALOG: PermissionOption[] = MODULES.flatMap(([moduleCode, moduleName, actions], moduleIndex) =>
  actions.map(([action, name]) => ({
    id: 0,
    code: `${moduleCode}.${action}`,
    name,
    action,
    moduleId: moduleIndex + 1,
    moduleCode,
    moduleName,
    grantable: true,
  })),
).map((permission, index) => ({ ...permission, id: index + 1 }));
const permissionId = (code: string) => CATALOG.find((permission) => permission.code === code)?.id ?? 0;

const NOW = new Date().toISOString();
const role = (data: Pick<RoleDetail, 'id' | 'code' | 'name'> & Partial<RoleDetail>): RoleDetail => ({
  description: null,
  isSystem: false,
  isActive: true,
  userCount: 0,
  createdAt: NOW,
  updatedAt: NOW,
  permissionIds: [],
  permissionCount: data.permissionIds?.length ?? 0,
  ...data,
});

let roles: RoleDetail[] = [
  role({
    id: 1,
    code: 'administrator',
    name: 'Administrador TI',
    description: 'Acceso total al cascarón administrativo.',
    isSystem: true,
    userCount: 1,
    permissionIds: CATALOG.map((permission) => permission.id),
  }),
  role({
    id: 2,
    code: 'consulta',
    name: 'Consulta',
    description: 'Solo lectura de usuarios.',
    userCount: 4,
    permissionIds: ['dashboard.access', 'admin.users.access', 'admin.users.read'].map(permissionId),
  }),
  role({ id: 3, code: 'auditor', name: 'Auditor', isActive: false }),
];
let nextId = roles.length + 1;

const problem = (status: number, code: string) => new ApiError(status, code, { code });
const find = (id: number) => {
  const found = roles.find((candidate) => candidate.id === id);
  if (!found) throw problem(404, 'ROLE_NOT_FOUND');
  return found;
};
const withCount = (data: RoleDetail): RoleDetail => ({ ...data, permissionCount: data.permissionIds.length });

/** Roles en memoria: los cambios duran hasta recargar la página. */
export const rolesMock: RolesRepository = {
  async list({ page, pageSize, search, filters }) {
    await simulateLatency();
    const status = filters.find((filter) => filter.columnId === 'status')?.value;
    const term = normalizeText(search.trim());
    const items = roles
      .filter((candidate) => !status || candidate.isActive === (status === 'active'))
      .filter((candidate) => !term || normalizeText(`${candidate.name} ${candidate.code}`).includes(term))
      .sort((a, b) => Number(b.isSystem) - Number(a.isSystem) || a.name.localeCompare(b.name, 'es'))
      .map((detail): Role => {
        const { permissionIds, ...summary } = detail;
        return { ...summary, permissionCount: permissionIds.length };
      });
    return { items: items.slice(page * pageSize, (page + 1) * pageSize), total: items.length };
  },
  async get(id) {
    await simulateLatency(150);
    return find(id);
  },
  async permissionCatalog() {
    await simulateLatency(150);
    return CATALOG;
  },
  async create(input) {
    await simulateLatency();
    if (roles.some((candidate) => candidate.code === input.code)) throw problem(409, 'ROLE_ALREADY_EXISTS');
    const created = withCount(role({ ...input, id: nextId++ }));
    roles = [...roles, created];
    return created;
  },
  async update(id, changes) {
    await simulateLatency();
    const current = find(id);
    const permissionsChange = changes.permissionIds !== undefined && changes.permissionIds.join() !== current.permissionIds.join();
    if (current.isSystem && (permissionsChange || (changes.isActive ?? current.isActive) !== current.isActive)) {
      throw problem(422, 'ROLE_IS_SYSTEM');
    }
    const updated = withCount({ ...current, ...changes, updatedAt: new Date().toISOString() });
    roles = roles.map((candidate) => (candidate.id === id ? updated : candidate));
    return updated;
  },
  async remove(id) {
    await simulateLatency();
    const current = find(id);
    if (current.isSystem) throw problem(422, 'ROLE_IS_SYSTEM');
    if (current.userCount > 0) throw problem(409, 'ROLE_IN_USE');
    roles = roles.filter((candidate) => candidate.id !== id);
  },
};
