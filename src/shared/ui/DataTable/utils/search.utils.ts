import type { ColumnDef } from '../types/dataTable.types';
import { normalizeText } from './filter.utils';
import { formatCellValue, getCellValue } from './row.utils';

const hasAccessor = <T>(column: ColumnDef<T>) => column.accessorKey !== undefined || column.accessorFn !== undefined;

/** Columnas en las que busca el buscador integrado en modo cliente. */
export const getSearchableColumns = <T>(columns: ColumnDef<T>[]): ColumnDef<T>[] =>
  columns.filter((column) => column.searchable ?? hasAccessor(column));

/**
 * Cada palabra buscada debe aparecer en el texto formateado de alguna columna buscable, sin
 * distinguir mayúsculas ni acentos: «ana lopez» encuentra a «Ana López».
 */
export function searchRows<T>(rows: T[], search: string, columns: ColumnDef<T>[]): T[] {
  const terms = normalizeText(search).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return rows;
  const searchable = getSearchableColumns(columns);
  if (searchable.length === 0) return rows;

  return rows.filter((row) => {
    const haystack = searchable
      .map((column) => normalizeText(formatCellValue(row, getCellValue(row, column), column)))
      .join('\n');
    return terms.every((term) => haystack.includes(term));
  });
}
