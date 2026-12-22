import { screen, within } from '@testing-library/react';
import type { ColumnDef } from '../types/dataTable.types';

export interface Person {
  id: string;
  name: string;
  age: number | null;
  role: 'admin' | 'editor' | 'viewer';
  active: boolean;
  /** `YYYY-MM-DD` */
  joinedAt: string | null;
}

export const people: Person[] = [
  { id: 'p1', name: 'Álvaro López', age: 40, role: 'admin', active: true, joinedAt: '2024-03-10' },
  { id: 'p2', name: 'beatriz Cruz', age: 25, role: 'editor', active: false, joinedAt: '2024-01-05' },
  { id: 'p3', name: 'Carlos Lopez', age: null, role: 'viewer', active: true, joinedAt: null },
  { id: 'p4', name: 'Diana Ruiz', age: 9, role: 'viewer', active: true, joinedAt: '2023-12-31' },
];

export const columns: ColumnDef<Person>[] = [
  { id: 'name', accessorKey: 'name', header: 'Nombre', sortable: true, filter: { type: 'text', debounceMs: 0 } },
  { id: 'age', accessorKey: 'age', header: 'Edad', sortable: true, filter: { type: 'numberRange', debounceMs: 0 } },
  {
    id: 'role',
    accessorKey: 'role',
    header: 'Rol',
    filter: {
      type: 'select',
      options: [
        { label: 'Administrador', value: 'admin' },
        { label: 'Editor', value: 'editor' },
        { label: 'Consulta', value: 'viewer' },
      ],
    },
  },
  { id: 'active', accessorKey: 'active', header: 'Activo', filter: { type: 'boolean' } },
];

export const createPeople = (count: number): Person[] =>
  Array.from({ length: count }, (_, i) => ({
    id: `n${i + 1}`,
    name: `Persona ${i + 1}`,
    age: i + 1,
    role: 'viewer',
    active: true,
    joinedAt: null,
  }));

/** Primera celda de datos de cada fila del cuerpo, en orden visual. */
export function getNames(cellIndex = 0): string[] {
  const [, body] = screen.getAllByRole('rowgroup');
  return within(body)
    .getAllByRole('row')
    .map((row) => within(row).queryAllByRole('cell')[cellIndex]?.textContent ?? '');
}
