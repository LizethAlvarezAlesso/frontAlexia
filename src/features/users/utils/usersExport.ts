import { createXlsx, formatDate } from '@shared/lib';
import type { TableFilter, TableSort } from '@shared/ui';
import { usersApi } from '../api/users.api';
import { USER_STATUSES } from '../constants';
import type { OrganizationUser } from '../types';

/** Máximo que acepta `GET /api/v1/users` por página. */
const PAGE_SIZE = 100;
/** Tope de seguridad: más registros que esto no caben en una exportación desde el navegador. */
export const USERS_EXPORT_LIMIT = 10_000;

export interface UsersExportQuery {
  filters: TableFilter[];
  sorting: TableSort[];
  search: string;
}

/** Todas las páginas con los mismos filtros, búsqueda y orden que la tabla. */
export async function fetchAllUsers(query: UsersExportQuery): Promise<{ users: OrganizationUser[]; truncated: boolean }> {
  const users: OrganizationUser[] = [];
  for (let page = 0; users.length < USERS_EXPORT_LIMIT; page++) {
    const { items, total } = await usersApi.list({ ...query, page, pageSize: PAGE_SIZE });
    users.push(...items);
    if (items.length < PAGE_SIZE || users.length >= total) {
      return { users, truncated: false };
    }
  }
  return { users: users.slice(0, USERS_EXPORT_LIMIT), truncated: true };
}

export function buildUsersWorkbook(users: readonly OrganizationUser[]): Blob {
  return createXlsx({
    name: 'Usuarios',
    columns: ['Nombre', 'Apellidos', 'Usuario', 'Correo', 'Roles', 'Estado', 'Último acceso'],
    widths: [20, 24, 20, 32, 32, 14, 20],
    rows: users.map((user) => [
      user.firstName,
      user.lastName,
      user.username,
      user.email,
      user.roles.join(', '),
      USER_STATUSES[user.status].label,
      user.lastAccessAt ? formatDate(user.lastAccessAt) : 'Nunca',
    ]),
  });
}

/** `usuarios-2026-12-21.xlsx` */
export const usersExportFileName = (date = new Date()) => {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `usuarios-${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}.xlsx`;
};
