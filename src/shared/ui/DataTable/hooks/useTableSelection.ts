import { useMemo, useState } from 'react';
import type { DataTableProps, RowId, SelectionMode } from '../types/dataTable.types';
import { useControllableState } from './useControllableState';
import { useStableCallback } from './useStableCallback';

const NO_SELECTION: RowId[] = [];

const isSameSelection = (a: RowId[], b: RowId[]) => a.length === b.length && a.every((id, i) => id === b[i]);

type TableSelectionOptions<T> = Pick<
  DataTableProps<T>,
  'selectedRowIds' | 'defaultSelectedRowIds' | 'onSelectionChange'
> & {
  mode: SelectionMode;
  rows: T[];
  /** Filas más recientes, incluidas las modificadas en el mismo evento. */
  getRows: () => T[];
  getRowId: (row: T) => RowId;
  /** Con paginación en servidor, `rows` es solo una página: recuerda las filas ya elegidas. */
  rememberRows: boolean;
};

export function useTableSelection<T>({
  selectedRowIds,
  defaultSelectedRowIds = NO_SELECTION,
  onSelectionChange,
  mode,
  rows,
  getRows,
  getRowId,
  rememberRows,
}: TableSelectionOptions<T>) {
  const { value, initialValue, get, set } = useControllableState<RowId[], [T[]]>({
    value: selectedRowIds,
    defaultValue: defaultSelectedRowIds,
    onChange: onSelectionChange,
  });
  const [rememberedRows, setRememberedRows] = useState<ReadonlyMap<RowId, T>>(() => new Map());

  const findRows = (ids: RowId[], source: T[]): T[] => {
    if (ids.length === 0) return [];
    const byId = new Map(source.map((row) => [getRowId(row), row]));
    return ids.flatMap((id) => {
      const row = byId.get(id) ?? (rememberRows ? rememberedRows.get(id) : undefined);
      return row === undefined ? [] : [row];
    });
  };

  const selectedRows = findRows(value, rows);
  // En cliente, una selección solo es válida mientras la fila exista en los datos.
  const validIds = rememberRows ? value : selectedRows.map(getRowId);
  const selectedIdSet = useMemo(() => new Set(value), [value]);

  const change = useStableCallback((ids: RowId[]) => {
    const nextRows = findRows(ids, getRows());
    const nextIds = rememberRows ? ids : nextRows.map(getRowId);
    if (isSameSelection(nextIds, get())) return;
    if (rememberRows) setRememberedRows(new Map(nextRows.map((row) => [getRowId(row), row])));
    set(nextIds, nextRows);
  });

  const toggleRow = useStableCallback((id: RowId) => {
    const current = get();
    if (current.includes(id)) change(current.filter((item) => item !== id));
    else change(mode === 'single' ? [id] : [...current, id]);
  });

  const setRowsSelected = useStableCallback((ids: RowId[], selected: boolean) => {
    const others = get().filter((id) => !ids.includes(id));
    change(selected ? [...others, ...ids] : others);
  });

  const clearSelection = useStableCallback(() => change(NO_SELECTION));
  const resetSelection = useStableCallback(() => change(initialValue));

  /** Mantiene la selección coherente cuando una fila desaparece o cambia de identificador. */
  const renameRow = useStableCallback((id: RowId, nextId: RowId | undefined) => {
    const current = get();
    if (id === nextId || !current.includes(id)) return;
    change(current.flatMap((item) => (item !== id ? [item] : nextId === undefined ? [] : [nextId])));
  });

  const getSelectedRows = useStableCallback(() => findRows(get(), getRows()));

  return {
    selectedRows,
    selectedRowIds: validIds,
    selectedIdSet,
    toggleRow,
    setRowsSelected,
    clearSelection,
    resetSelection,
    renameRow,
    getSelectedRows,
  };
}
