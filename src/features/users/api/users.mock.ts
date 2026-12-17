import { ApiError, simulateLatency } from '@shared/api';
import { normalizeText } from '@shared/lib';
import type { TableFilter, TableSort } from '@shared/ui';
import type { OrganizationUser, UserFields, UserStatus } from '../types';
import type { UsersRepository } from './users.repository';

const FIRST_NAMES = ['Ana', 'Bruno', 'Carla', 'Diego', 'Elena', 'Fabián', 'Gloria', 'Héctor'];
const LAST_NAMES = ['Aguilar', 'Benítez', 'Cárdenas', 'Domínguez', 'Escobar', 'Fuentes'];
const ROLES = ['Consulta', 'Editor', 'Consulta', 'Administrador TI', 'Editor'];
const HOUR = 3_600_000;
/** Roles de ejemplo para editar (en el backend salen de `iam.roles`). */
const MOCK_ROLES = [
  { id: 1, name: 'Administrador TI' },
  { id: 2, name: 'Editor' },
  { id: 3, name: 'Consulta' },
];

const getStatus = (index: number): UserStatus => {
  if (index % 8 === 7) return 'inactive';
  return index % 8 === 3 ? 'pending' : 'active';
};

let users: OrganizationUser[] = LAST_NAMES.flatMap((lastName, l) =>
  FIRST_NAMES.map((firstName, f) => {
    const index = l * FIRST_NAMES.length + f;
    const status = getStatus(index);
    return {
      id: index + 1,
      name: `${firstName} ${lastName}`,
      firstName,
      lastName,
      username: `${normalizeText(firstName)}.${normalizeText(lastName)}`,
      email: `${normalizeText(firstName)}.${normalizeText(lastName)}@ejemplo.com`,
      roles: [ROLES[index % ROLES.length]],
      status,
      lastAccessAt: status === 'pending' ? null : new Date(Date.now() - (index * 7 + 1) * HOUR).toISOString(),
    };
  }),
);

type Field = 'name' | 'status' | 'lastAccessAt';
const isField = (columnId: string): columnId is Field => ['name', 'status', 'lastAccessAt'].includes(columnId);

const matches = (user: OrganizationUser, { columnId, value }: TableFilter) =>
  !isField(columnId) || (Array.isArray(value) ? value.includes(user[columnId] ?? '') : user[columnId] === value);

function sortUsers(items: OrganizationUser[], [sort]: TableSort[]): OrganizationUser[] {
  if (!sort || !isField(sort.columnId)) return items;
  const field = sort.columnId;
  const factor = sort.direction === 'asc' ? 1 : -1;
  return [...items].sort((a, b) => (a[field] ?? '').localeCompare(b[field] ?? '', 'es') * factor);
}

function find(id: number): OrganizationUser {
  const user = users.find((candidate) => candidate.id === id);
  if (!user) throw new ApiError(404, 'Not found', { code: 'USER_NOT_FOUND' });
  return user;
}

function assertAvailable(fields: Pick<UserFields, 'email' | 'username'>, exceptId?: number) {
  const taken = users.some(
    (user) =>
      user.id !== exceptId &&
      (user.email === fields.email.toLowerCase() || user.username === fields.username.toLowerCase()),
  );
  if (taken) throw new ApiError(409, 'Conflict', { code: 'USER_ALREADY_EXISTS' });
}

function save(id: number, changes: Partial<OrganizationUser>): OrganizationUser {
  const updated = { ...find(id), ...changes };
  updated.name = `${updated.firstName} ${updated.lastName}`.trim();
  users = users.map((user) => (user.id === id ? updated : user));
  return updated;
}

/** Imita a un backend que busca, filtra, ordena, pagina y administra (en memoria). */
export const usersMock: UsersRepository = {
  async list({ page, pageSize, search, filters, sorting }) {
    await simulateLatency();
    const query = normalizeText(search);
    const found = users.filter(
      (user) =>
        user.status !== 'deleted' &&
        normalizeText(`${user.name} ${user.email}`).includes(query) && filters.every((filter) => matches(user, filter)),
    );
    const items = sortUsers(found, sorting).slice(page * pageSize, (page + 1) * pageSize);
    return { items, total: found.length };
  },

  async create(input) {
    await simulateLatency();
    // La contraseña temporal no se guarda en el mock.
    const fields: UserFields = {
      firstName: input.firstName,
      lastName: input.lastName,
      email: input.email,
      username: input.username,
    };
    assertAvailable(fields);
    const user: OrganizationUser = {
      ...fields,
      email: fields.email.toLowerCase(),
      username: fields.username.toLowerCase(),
      id: Math.max(0, ...users.map((candidate) => candidate.id)) + 1,
      name: `${fields.firstName} ${fields.lastName}`.trim(),
      roles: [],
      status: 'active',
      lastAccessAt: null,
    };
    users = [user, ...users];
    return user;
  },

  async update(id, changes) {
    await simulateLatency();
    const current = find(id);
    assertAvailable({ email: changes.email ?? current.email, username: changes.username ?? current.username }, id);
    return save(id, changes);
  },

  async setStatus(id, status) {
    await simulateLatency();
    return save(id, { status });
  },

  async resetPassword(id) {
    await simulateLatency();
    return find(id);
  },

  async revokeSessions(id) {
    await simulateLatency();
    find(id);
    return 1;
  },

  async remove(id) {
    await simulateLatency();
    save(id, { status: 'deleted' });
  },

  async roleAccess(id) {
    await simulateLatency();
    const user = find(id);
    return {
      editable: true,
      options: MOCK_ROLES,
      assignedIds: MOCK_ROLES.filter((role) => user.roles.includes(role.name)).map((role) => role.id),
      locked: [],
    };
  },

  async setRoles(id, roleIds) {
    await simulateLatency();
    save(id, { roles: MOCK_ROLES.filter((role) => roleIds.includes(role.id)).map((role) => role.name) });
  },
};
