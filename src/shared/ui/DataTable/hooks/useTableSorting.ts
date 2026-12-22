import { useCallback } from 'react';
import type { DataTableProps, TableSort } from '../types/dataTable.types';
import { getNextSorting } from '../utils/sorting.utils';
import { useControllableState } from './useControllableState';

const NO_SORTING: TableSort[] = [];

type TableSortingOptions = Pick<DataTableProps<unknown>, 'sorting' | 'defaultSorting' | 'onSortingChange'>;

export function useTableSorting({ sorting, defaultSorting = NO_SORTING, onSortingChange }: TableSortingOptions) {
  const { value, initialValue, get, set } = useControllableState<TableSort[]>({
    value: sorting,
    defaultValue: defaultSorting,
    onChange: onSortingChange,
  });

  const toggleSort = useCallback((columnId: string) => set(getNextSorting(get(), columnId)), [get, set]);

  const resetSorting = useCallback(() => {
    if (JSON.stringify(get()) !== JSON.stringify(initialValue)) set(initialValue);
  }, [get, set, initialValue]);

  return { sorting: value, toggleSort, resetSorting };
}
