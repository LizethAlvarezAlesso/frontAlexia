import { createElement, useCallback, useMemo } from 'react';
import { RowActionsMenu } from '../../RowActionsMenu/RowActionsMenu';
import type { ColumnDef, ColumnVisibility, DataTableProps } from '../types/dataTable.types';
import { useControllableState } from './useControllableState';
import type { PinSide } from './usePinnedOffsets';

export const ROW_ACTIONS_COLUMN_ID = '__rowActions';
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
  | 'getRowActions'
  | 'getRowLabel'
  | 'rowActionsHeader'
  | 'stickyRowActions'
> & {
  /** Columnas de control (expandir, seleccionar) que anteceden a las de datos. */
  controlColumnCount: number;
  /** Visibilidad guardada en el navegador; tiene prioridad sobre `defaultColumnVisibility`. */
  storedVisibility?: ColumnVisibility;
  /** Guarda cada cambio (no controlado o controlado). */
  onPersistVisibility?: (visibility: ColumnVisibility) => void;
};

export function useTableColumns<T>({
  columns,
  columnVisibility,
  defaultColumnVisibility = NO_OVERRIDES,
  onColumnVisibilityChange,
  rowActions,
  getRowActions,
  getRowLabel,
  rowActionsHeader = 'Acciones',
  stickyRowActions = true,
  controlColumnCount,
  storedVisibility,
  onPersistVisibility,
}: TableColumnsOptions<T>) {
  const { value: visibility, get, set } = useControllableState<ColumnVisibility>({
    value: columnVisibility,
    defaultValue: storedVisibility ?? defaultColumnVisibility,
    onChange: (next) => {
      onPersistVisibility?.(next);
      onColumnVisibilityChange?.(next);
    },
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
        searchable: false,
        pinned: stickyRowActions ? 'right' : undefined,
        renderCell: ({ row, rowId, rowIndex, rowState }) => rowActions({ row, rowId, rowIndex, rowState }),
      });
    } else if (getRowActions) {
      visible.push({
        id: ROW_ACTIONS_COLUMN_ID,
        header: rowActionsHeader,
        align: 'right',
        width: 72,
        searchable: false,
        pinned: stickyRowActions ? 'right' : undefined,
        renderCell: ({ row, rowId, rowIndex, rowState }) =>
          createElement(RowActionsMenu, {
            label: getRowLabel?.(row) ?? String(rowId),
            actions: getRowActions({ row, rowId, rowIndex, rowState }),
            disabled: rowState?.disabled,
            trigger: 'list',
          }),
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
  }, [columns, isColumnVisible, rowActions, getRowActions, getRowLabel, rowActionsHeader, controlColumnCount, stickyRowActions]);

  const setColumnVisible = useCallback(
    (columnId: string, visible: boolean) => set({ ...get(), [columnId]: visible }),
    [get, set],
  );
  /** Vuelve a la configuración de las columnas, ignorando lo que el usuario haya guardado. */
  const resetColumnVisibility = useCallback(() => set(defaultColumnVisibility), [set, defaultColumnVisibility]);
  const isCustomized = columns.some(
    (column) => (visibility[column.id] ?? column.visible ?? true) !== (defaultColumnVisibility[column.id] ?? column.visible ?? true),
  );

  return { visibleColumns, isColumnVisible, setColumnVisible, resetColumnVisibility, isCustomized };
}
