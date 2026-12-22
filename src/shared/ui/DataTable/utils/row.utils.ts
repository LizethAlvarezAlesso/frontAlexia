import { formatDate } from '@shared/lib';
import type { ColumnDef, RowChange, RowId } from '../types/dataTable.types';

/** Identificador por defecto: la propiedad `id` de la fila. Nunca se recurre al índice. */
export function defaultGetRowId<T>(row: T): RowId {
  if (typeof row === 'object' && row !== null && 'id' in row) {
    const { id } = row;
    if (typeof id === 'string' || typeof id === 'number') return id;
  }
  throw new Error('DataTable: las filas no tienen una propiedad `id`; define `getRowId`.');
}

export function getCellValue<T>(row: T, column: ColumnDef<T>): unknown {
  if (column.accessorKey !== undefined) return row[column.accessorKey];
  return column.accessorFn?.(row);
}

function stringify(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'boolean') return value ? 'Sí' : 'No';
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? '' : formatDate(value);
  if (Array.isArray(value)) return value.map(stringify).join(', ');
  return String(value);
}

export function formatCellValue<T>(row: T, value: unknown, column: ColumnDef<T>): string {
  return column.formatValue ? column.formatValue({ value, row }) : stringify(value);
}

/* ------------------------------------------------------------------ */
/* Operaciones inmutables sobre filas                                  */
/* ------------------------------------------------------------------ */

interface RowChangeResult<T> {
  /** La MISMA referencia recibida cuando no hay nada que cambiar. */
  rows: T[];
  /** Cambio efectivo (sin claves que alteren el identificador). */
  change: RowChange<T>;
  warning?: string;
}

function replaceAt<T>(rows: T[], index: number, row: T): T[] {
  return rows.map((item, i) => (i === index ? row : item));
}

/** Quita de `changes` las claves que cambiarían el identificador de la fila. */
function withoutIdChanges<T>(row: T, changes: Partial<T>, getRowId: (row: T) => RowId): Partial<T> {
  const id = getRowId(row);
  const safe: Partial<T> = { ...changes };
  for (const key of Object.keys(changes) as (keyof T)[]) {
    if (getRowId({ ...row, [key]: changes[key] }) !== id) delete safe[key];
  }
  return safe;
}

export function resolveRowChange<T>(
  rows: T[],
  change: RowChange<T>,
  getRowId: (row: T) => RowId,
): RowChangeResult<T> {
  const indexOf = (id: RowId) => rows.findIndex((row) => getRowId(row) === id);

  if (change.type === 'insert') {
    const existing = indexOf(getRowId(change.row));
    return { change, rows: existing === -1 ? [change.row, ...rows] : replaceAt(rows, existing, change.row) };
  }

  const index = indexOf(change.id);
  if (index === -1) return { rows, change, warning: `no existe una fila con id "${change.id}"` };

  switch (change.type) {
    case 'remove':
      return { change, rows: rows.filter((_, i) => i !== index) };

    case 'replace': {
      const nextId = getRowId(change.row);
      const owner = indexOf(nextId);
      if (owner !== -1 && owner !== index) {
        return { rows, change, warning: `el id "${nextId}" ya pertenece a otra fila` };
      }
      return { change, rows: rows[index] === change.row ? rows : replaceAt(rows, index, change.row) };
    }

    case 'update': {
      const current = rows[index];
      const changes = withoutIdChanges(current, change.changes, getRowId);
      const keys = Object.keys(changes) as (keyof T)[];
      const hasChanges = keys.some((key) => !Object.is(current[key], changes[key]));
      return {
        change: { ...change, changes },
        rows: hasChanges ? replaceAt(rows, index, { ...current, ...changes }) : rows,
        warning:
          keys.length < Object.keys(change.changes).length
            ? `una actualización parcial no puede cambiar el id "${change.id}"; se ignoró esa parte`
            : undefined,
      };
    }
  }
}

/**
 * Aplica una operación de fila sin mutar `rows`. Sirve para trasladar el `change` de
 * `onDataChange` a cualquier fuente: `setState`, `queryClient.setQueryData`, etc.
 */
export function applyRowChange<T>(
  rows: T[],
  change: RowChange<T>,
  getRowId: (row: T) => RowId = defaultGetRowId,
): T[] {
  return resolveRowChange(rows, change, getRowId).rows;
}
