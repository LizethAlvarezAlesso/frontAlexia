import type { DataTableProps, RowId } from '../types/dataTable.types';
import { DataTableRow, type DataTableRowOptions } from './DataTableRow';

interface DataTableBodyProps<T> extends DataTableRowOptions<T>, Pick<DataTableProps<T>, 'getRowLabel' | 'isRowExpandable'> {
  rows: T[];
  getRowId: (row: T) => RowId;
  selectedIds: ReadonlySet<RowId>;
  expandedIds: ReadonlySet<RowId>;
  isDisabled: (row: T) => boolean;
  isSelectable: (row: T) => boolean;
}

/** Traduce el estado de la tabla a valores simples por fila, para que `memo` sea efectivo. */
export function DataTableBody<T>({
  rows,
  getRowId,
  getRowLabel,
  selectedIds,
  expandedIds,
  isDisabled,
  isSelectable,
  isRowExpandable,
  ...rowOptions
}: DataTableBodyProps<T>) {
  return rows.map((row, rowIndex) => {
    const rowId = getRowId(row);
    return (
      <DataTableRow
        key={rowId}
        {...rowOptions}
        row={row}
        rowId={rowId}
        rowIndex={rowIndex}
        label={getRowLabel?.(row) ?? String(rowId)}
        selected={rowOptions.enableSelection && selectedIds.has(rowId)}
        selectable={isSelectable(row)}
        disabled={isDisabled(row)}
        expanded={expandedIds.has(rowId)}
        expandable={rowOptions.enableExpandableRows && (isRowExpandable?.(row) ?? true)}
      />
    );
  });
}
