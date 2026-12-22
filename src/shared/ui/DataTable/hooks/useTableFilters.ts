import { useCallback, useState } from 'react';
import type { ColumnDef, DataTableProps, FilterValue, TableFilter } from '../types/dataTable.types';
import { createTableFilter, isSameFilter } from '../utils/filter.utils';
import { useControllableState } from './useControllableState';

const NO_FILTERS: TableFilter[] = [];

type TableFiltersOptions = Pick<DataTableProps<unknown>, 'filters' | 'defaultFilters' | 'onFiltersChange'>;

/** Estado de los filtros aplicados (no de lo que se está escribiendo; ver `useDebouncedDraft`). */
export function useTableFilters({ filters, defaultFilters = NO_FILTERS, onFiltersChange }: TableFiltersOptions) {
  const { value, initialValue, get, set } = useControllableState<TableFilter[]>({
    value: filters,
    defaultValue: defaultFilters,
    onChange: onFiltersChange,
  });

  /**
   * Al limpiar desde fuera del control (chip, toolbar o ref) puede haber texto pendiente del
   * debounce. Cambiar la versión remonta ese control y descarta el borrador.
   */
  const [versions, setVersions] = useState<{ all: number; byColumn: Record<string, number> }>({
    all: 0,
    byColumn: {},
  });

  const setFilterValue = useCallback(
    <T>(column: ColumnDef<T>, nextValue: FilterValue | undefined) => {
      const current = get();
      const previous = current.find(({ columnId }) => columnId === column.id);
      const next = createTableFilter(column, nextValue);
      if (isSameFilter(previous, next)) return;
      if (!next) set(current.filter((filter) => filter !== previous));
      else if (!previous) set([...current, next]);
      else set(current.map((filter) => (filter === previous ? next : filter)));
    },
    [get, set],
  );

  const clearFilter = useCallback(
    (columnId: string) => {
      setVersions((v) => ({ ...v, byColumn: { ...v.byColumn, [columnId]: (v.byColumn[columnId] ?? 0) + 1 } }));
      const current = get();
      if (current.some((filter) => filter.columnId === columnId)) {
        set(current.filter((filter) => filter.columnId !== columnId));
      }
    },
    [get, set],
  );

  const replaceFilters = useCallback(
    (next: TableFilter[]) => {
      setVersions((v) => ({ ...v, all: v.all + 1 }));
      if (JSON.stringify(get()) !== JSON.stringify(next)) set(next);
    },
    [get, set],
  );

  const clearFilters = useCallback(() => replaceFilters(NO_FILTERS), [replaceFilters]);
  const resetFilters = useCallback(() => replaceFilters(initialValue), [replaceFilters, initialValue]);

  const getControlKey = (columnId: string) => `${columnId}:${versions.all}:${versions.byColumn[columnId] ?? 0}`;

  return { filters: value, setFilterValue, clearFilter, clearFilters, resetFilters, getControlKey };
}
