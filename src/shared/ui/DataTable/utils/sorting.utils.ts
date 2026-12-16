import type { ColumnDef, TableSort } from '../types/dataTable.types';
import { getCellValue } from './row.utils';
import { isBlank, toDate, toNumber } from './value.utils';

const collator = new Intl.Collator('es', { numeric: true, sensitivity: 'base' });

type SortKey = string | number | null;

function toSortKey(value: unknown, sortType: ColumnDef<unknown>['sortType'] = 'auto'): SortKey {
  if (isBlank(value)) return null;
  switch (sortType) {
    case 'number':
      return toNumber(value);
    case 'date':
      return toDate(value)?.getTime() ?? null;
    case 'text':
      return String(value);
    case 'auto':
      if (value instanceof Date) return toDate(value)?.getTime() ?? null;
      if (typeof value === 'number' || typeof value === 'bigint') return toNumber(value);
      if (typeof value === 'boolean') return Number(value);
      return String(value);
  }
}

/** Los valores vacíos quedan al final en ambos sentidos. */
function compareKeys(a: SortKey, b: SortKey, factor: 1 | -1): number {
  if (a === null || b === null) return Number(a === null) - Number(b === null);
  const result = typeof a === 'number' && typeof b === 'number' ? a - b : collator.compare(String(a), String(b));
  return result * factor;
}

/** Orden estable sobre una copia. Con varios criterios, los siguientes resuelven los empates. */
export function sortRows<T>(rows: T[], sorting: TableSort[], columns: ColumnDef<T>[]): T[] {
  const criteria = sorting.flatMap(({ columnId, direction }) => {
    const column = columns.find(({ id }) => id === columnId);
    return column ? [{ column, factor: direction === 'desc' ? (-1 as const) : (1 as const) }] : [];
  });
  if (criteria.length === 0) return rows;

  // Las claves se calculan una vez por fila y no en cada comparación.
  const entries = rows.map((row) => ({
    row,
    keys: criteria.map(({ column }) =>
      column.sortComparator ? null : toSortKey(getCellValue(row, column), column.sortType),
    ),
  }));

  entries.sort((a, b) => {
    for (const [i, { column, factor }] of criteria.entries()) {
      const result = column.sortComparator
        ? column.sortComparator(a.row, b.row) * factor
        : compareKeys(a.keys[i], b.keys[i], factor);
      if (result !== 0) return result;
    }
    return 0;
  });

  return entries.map(({ row }) => row);
}

/** Ciclo del encabezado: ascendente → descendente → sin orden. */
export function getNextSorting(sorting: TableSort[], columnId: string): TableSort[] {
  const current = sorting.find((sort) => sort.columnId === columnId);
  if (!current) return [{ columnId, direction: 'asc' }];
  return current.direction === 'asc' ? [{ columnId, direction: 'desc' }] : [];
}
