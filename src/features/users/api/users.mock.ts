import { simulateLatency } from '@shared/api';
import { normalizeText } from '@shared/lib';
import type { TableFilter, TableSort } from '@shared/ui';
import type { OrganizationUser, UserStatus } from '../types';
import type { UsersRepository } from './users.repository';

const FIRST_NAMES = ['Ana', 'Bruno', 'Carla', 'Diego', 'Elena', 'Fabián', 'Gloria', 'Héctor'];
const LAST_NAMES = ['Aguilar', 'Benítez', 'Cárdenas', 'Domínguez', 'Escobar', 'Fuentes'];
const ROLES = ['Consulta', 'Editor', 'Consulta', 'Administrador', 'Editor'];
const HOUR = 3_600_000;

const getStatus = (index: number): UserStatus => {
  if (index % 8 === 7) return 'inactive';
  return index % 8 === 3 ? 'pending' : 'active';
};

const users: OrganizationUser[] = LAST_NAMES.flatMap((lastName, l) =>
  FIRST_NAMES.map((firstName, f) => {
    const index = l * FIRST_NAMES.length + f;
    const status = getStatus(index);
    return {
      id: `demo-user-${index + 1}`,
      name: `${firstName} ${lastName}`,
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

/** Imita a un backend que busca, filtra, ordena y pagina. */
export const usersMock: UsersRepository = {
  async list({ page, pageSize, search, filters, sorting }) {
    await simulateLatency();
    const query = normalizeText(search);
    const found = users.filter(
      (user) =>
        normalizeText(`${user.name} ${user.email}`).includes(query) && filters.every((filter) => matches(user, filter)),
    );
    const items = sortUsers(found, sorting).slice(page * pageSize, (page + 1) * pageSize);
    return { items, total: found.length };
  },
};
