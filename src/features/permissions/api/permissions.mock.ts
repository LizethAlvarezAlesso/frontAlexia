import { ApiError, simulateLatency } from '@shared/api';
import { normalizeText } from '@shared/lib';
import type { AccessPermission, MatrixRole, PermissionExceptionInfo, PermissionItem, UserAccess } from '../types';
import type { PermissionsRepository } from './permissions.repository';

/** Datos de demostración: los cambios duran hasta recargar la página. */
const NOW = new Date().toISOString();
const MODULES: [code: string, name: string, actions: [string, string][]][] = [
  ['dashboard', 'Inicio', [['access', 'Acceder']]],
  [
    'admin.users',
    'Usuarios',
    [
      ['access', 'Acceder'],
      ['read', 'Consultar'],
      ['create', 'Crear'],
      ['update', 'Editar'],
    ],
  ],
  [
    'admin.roles',
    'Roles',
    [
      ['access', 'Acceder'],
      ['read', 'Consultar'],
      ['manage', 'Administrar'],
      ['assign', 'Asignar'],
    ],
  ],
  [
    'admin.permissions',
    'Permisos',
    [
      ['access', 'Acceder'],
      ['read', 'Consultar'],
      ['manage', 'Administrar'],
      ['assign', 'Asignar excepciones'],
    ],
  ],
];

let catalog: PermissionItem[] = MODULES.flatMap(([moduleCode, moduleName, actions], moduleIndex) =>
  actions.map(([action, name]) => ({
    id: 0,
    code: `${moduleCode}.${action}`,
    name,
    action,
    description: null,
    isActive: true,
    isSystem: true,
    moduleId: moduleIndex + 1,
    moduleCode,
    moduleName,
    roleCount: 0,
    exceptionCount: 0,
    updatedAt: NOW,
  })),
).map((permission, index) => ({ ...permission, id: index + 1 }));
const permissionId = (code: string) => catalog.find((permission) => permission.code === code)?.id ?? 0;
let nextPermissionId = catalog.length + 1;

const roles: MatrixRole[] = [
  { id: 1, code: 'administrator', name: 'Administrador TI', isSystem: true, isActive: true },
  { id: 2, code: 'consulta', name: 'Consulta', isSystem: false, isActive: true },
];
let grants = [
  ...catalog.map((p) => ({ roleId: 1, permissionId: p.id })),
  ...['dashboard.access', 'admin.users.access', 'admin.users.read'].map((code) => ({
    roleId: 2,
    permissionId: permissionId(code),
  })),
];

const users = [
  { id: 1, name: 'Ana Ruiz', email: 'ana@ejemplo.com' },
  { id: 2, name: 'Carlos Méndez', email: 'carlos@ejemplo.com' },
  { id: 3, name: 'Lucía Torres', email: 'lucia@ejemplo.com' },
];
/** Quién tiene sesión en el modo de demostración (ver auth.mock). */
const ACTOR_ID = 1;
const userRoles = new Map<number, number[]>([
  [1, [1]],
  [2, [2]],
  [3, []],
]);
const exceptions = new Map<number, Map<number, PermissionExceptionInfo>>();

const problem = (status: number, code: string) => new ApiError(status, code, { code });
const withCounts = (p: PermissionItem): PermissionItem => ({
  ...p,
  roleCount: grants.filter((g) => g.permissionId === p.id).length,
  exceptionCount: [...exceptions.values()].filter((byPermission) => byPermission.has(p.id)).length,
});
const findPermission = (id: number) => {
  const found = catalog.find((p) => p.id === id);
  if (!found) throw problem(404, 'PERMISSION_NOT_FOUND');
  return found;
};

function accessOf(userId: number): UserAccess {
  const user = users.find((candidate) => candidate.id === userId);
  if (!user) throw problem(404, 'USER_NOT_FOUND');
  const assigned = new Set(userRoles.get(userId) ?? []);
  const own = exceptions.get(userId) ?? new Map<number, PermissionExceptionInfo>();
  const permissions = catalog
    .filter((p) => p.isActive)
    .map((p): AccessPermission => {
      const grantedByRoles = roles
        .filter((r) => r.isActive && assigned.has(r.id) && grants.some((g) => g.roleId === r.id && g.permissionId === p.id))
        .map((r) => r.name);
      const exception = own.get(p.id) ?? null;
      const effective = exception?.effect !== 'DENY' && (exception?.effect === 'ALLOW' || grantedByRoles.length > 0);
      return { ...p, grantedByRoles, exception, effective, grantable: true };
    });
  return {
    user: { id: user.id, displayName: user.name, email: user.email, status: 'ACTIVE' },
    editable: userId !== ACTOR_ID,
    roles: roles.map((r) => ({
      ...r,
      assigned: assigned.has(r.id),
      validFrom: assigned.has(r.id) ? NOW : null,
      validUntil: null,
      grantable: true,
    })),
    permissions,
  };
}

function editable(userId: number) {
  if (userId === ACTOR_ID) throw problem(403, 'OWN_ACCESS_NOT_EDITABLE');
}

export const permissionsMock: PermissionsRepository = {
  async list() {
    await simulateLatency();
    return catalog.map(withCounts);
  },
  async create(input) {
    await simulateLatency();
    const module = catalog.find((p) => p.moduleId === input.moduleId);
    if (!module) throw problem(404, 'MODULE_NOT_FOUND');
    const code = `${module.moduleCode}.${input.action}`;
    if (catalog.some((p) => p.code === code)) throw problem(409, 'PERMISSION_ALREADY_EXISTS');
    const created: PermissionItem = {
      ...module,
      id: nextPermissionId++,
      code,
      action: input.action,
      name: input.name,
      description: input.description,
      isActive: true,
      isSystem: false,
      updatedAt: new Date().toISOString(),
    };
    catalog = [...catalog, created];
    grants = [...grants, { roleId: 1, permissionId: created.id }];
    return withCounts(created);
  },
  async update(id, changes) {
    await simulateLatency();
    const current = findPermission(id);
    if (current.isSystem && changes.isActive === false) throw problem(422, 'PERMISSION_IS_SYSTEM');
    const updated = { ...current, ...changes, updatedAt: new Date().toISOString() };
    catalog = catalog.map((p) => (p.id === id ? updated : p));
    return withCounts(updated);
  },
  async remove(id) {
    await simulateLatency();
    const current = findPermission(id);
    if (current.isSystem || current.action === 'access') throw problem(422, 'PERMISSION_IS_SYSTEM');
    catalog = catalog.filter((p) => p.id !== id);
    grants = grants.filter((g) => g.permissionId !== id);
    for (const byPermission of exceptions.values()) byPermission.delete(id);
  },

  async roleMatrix() {
    await simulateLatency(150);
    return { roles, grants };
  },
  async setRolePermissions(roleId, permissionIds) {
    await simulateLatency();
    if (roles.find((r) => r.id === roleId)?.isSystem) throw problem(422, 'ROLE_IS_SYSTEM');
    grants = [...grants.filter((g) => g.roleId !== roleId), ...permissionIds.map((permissionId) => ({ roleId, permissionId }))];
  },

  async grantablePermissionIds() {
    await simulateLatency(100);
    // Quien tiene sesión en la demostración es Administrador TI: tiene todos los permisos activos.
    return catalog.filter((permission) => permission.isActive).map((permission) => permission.id);
  },

  async searchUsers(search) {
    await simulateLatency(150);
    const term = normalizeText(search.trim());
    return users.filter((u) => !term || normalizeText(`${u.name} ${u.email}`).includes(term));
  },
  async userAccess(userId) {
    await simulateLatency(150);
    return accessOf(userId);
  },
  async setUserRoles(userId, roleIds) {
    await simulateLatency();
    editable(userId);
    userRoles.set(userId, roleIds);
    return accessOf(userId);
  },
  async setException(userId, permissionId, input) {
    await simulateLatency();
    editable(userId);
    findPermission(permissionId);
    const own = exceptions.get(userId) ?? new Map<number, PermissionExceptionInfo>();
    own.set(permissionId, { ...input, validFrom: new Date().toISOString() });
    exceptions.set(userId, own);
    return accessOf(userId);
  },
  async removeException(userId, permissionId) {
    await simulateLatency();
    editable(userId);
    if (!exceptions.get(userId)?.delete(permissionId)) throw problem(404, 'EXCEPTION_NOT_FOUND');
    return accessOf(userId);
  },
};
