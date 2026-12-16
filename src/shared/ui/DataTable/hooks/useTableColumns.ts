import { useCallback, useMemo } from 'react';
import type { ColumnDef, ColumnVisibility, DataTableProps } from '../types/dataTable.types';
import { useControllableState } from './useControllableState';
import type { PinSide } from './usePinnedOffsets';

const ROW_ACTIONS_COLUMN_ID = '__rowActions';
const NO_OVERRIDES: ColumnVisibility = {};

export interface ColumnPin {
  side: PinSide;
  /** Posición desde el borde: define qué columnas fijas la preceden. */
  index: number;
  /** Es la que colinda con las columnas que se desplazan. */
  isEdge: boolean;
}

/** Columna visible, en su orden final. */
export interface TableColumn<T> {
  def: ColumnDef<T>;
  pin?: ColumnPin;
}

type TableColumnsOptions<T> = Pick<
  DataTableProps<T>,
  | 'columns'
  | 'columnVisibility'
  | 'defaultColumnVisibility'
  | 'onColumnVisibilityChange'
  | 'rowActions'
  | 'rowActionsHeader'
> & {
  /** Columnas de control (expandir, seleccionar) que anteceden a las de datos. */
  controlColumnCount: number;
};

export function useTableColumns<T>({
  columns,
  columnVisibility,
  defaultColumnVisibility = NO_OVERRIDES,
  onColumnVisibilityChange,
  rowActions,
  rowActionsHeader = 'Acciones',
  controlColumnCount,
}: TableColumnsOptions<T>) {
  const { value: visibility, initialValue, get, set } = useControllableState<ColumnVisibility>({
    value: columnVisibility,
    defaultValue: defaultColumnVisibility,
    onChange: onColumnVisibilityChange,
  });

  const isColumnVisible = useCallback(
    (column: ColumnDef<T>) => visibility[column.id] ?? column.visible ?? true,
    [visibility],
  );

  const visibleColumns = useMemo<TableColumn<T>[]>(() => {
    const visible = columns.filter(isColumnVisible);
    if (rowActions) {
      visible.push({
        id: ROW_ACTIONS_COLUMN_ID,
        header: rowActionsHeader,
        align: 'right',
        renderCell: ({ row, rowId, rowIndex }) => rowActions({ row, rowId, rowIndex }),
      });
    }

    const left = visible.filter(({ pinned }) => pinned === 'left');
    const right = visible.filter(({ pinned }) => pinned === 'right');
    return [
      ...left.map((def, i) => ({
        def,
        pin: { side: 'left' as const, index: controlColumnCount + i, isEdge: i === left.length - 1 },
      })),
      ...visible.filter(({ pinned }) => !pinned).map((def) => ({ def })),
      ...right.map((def, i) => ({
        def,
        pin: { side: 'right' as const, index: right.length - 1 - i, isEdge: i === 0 },
      })),
    ];
  }, [columns, isColumnVisible, rowActions, rowActionsHeader, controlColumnCount]);

  const setColumnVisible = useCallback(
    (columnId: string, visible: boolean) => set({ ...get(), [columnId]: visible }),
    [get, set],
  );
  const resetColumnVisibility = useCallback(() => set(initialValue), [set, initialValue]);

  return { visibleColumns, isColumnVisible, setColumnVisible, resetColumnVisibility };
}
