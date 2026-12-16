import { memo, useId, type KeyboardEvent, type MouseEvent } from 'react';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import Checkbox from '@mui/material/Checkbox';
import IconButton from '@mui/material/IconButton';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import type { ColumnPin, TableColumn } from '../hooks/useTableColumns';
import type { DataTableDensity, DataTableProps, RowContext, RowId } from '../types/dataTable.types';
import { getPinnedStyles, getRowTint } from './dataTable.styles';
import { DataTableCell } from './DataTableCell';

const INTERACTIVE_ELEMENTS = 'a, button, input, select, textarea, label, [role="button"], [role="checkbox"]';

/** El clic fue sobre un control de la celda, o en un portal (menú, diálogo) abierto desde ella. */
function isInteractiveTarget(target: EventTarget, row: HTMLElement): boolean {
  if (!(target instanceof Element) || !row.contains(target)) return true;
  const control = target.closest(INTERACTIVE_ELEMENTS);
  return control !== null && row.contains(control);
}

export interface DataTableRowOptions<T>
  extends Pick<DataTableProps<T>, 'getRowProps' | 'renderExpandedRow' | 'renderRow'> {
  columns: TableColumn<T>[];
  /** Fijación de las columnas de control cuando hay columnas fijas a la izquierda. */
  controlPins: { expand?: ColumnPin; select?: ColumnPin };
  density: DataTableDensity;
  enableSelection: boolean;
  enableExpandableRows: boolean;
  onToggleSelected: (id: RowId) => void;
  onToggleExpanded: (id: RowId) => void;
  /** Debe tener identidad estable. */
  onRowClick?: (row: T) => void;
}

interface DataTableRowProps<T> extends RowContext<T>, DataTableRowOptions<T> {
  label: string;
  selected: boolean;
  selectable: boolean;
  disabled: boolean;
  expanded: boolean;
  expandable: boolean;
}

function DataTableRowBase<T>({
  row,
  rowId,
  rowIndex,
  label,
  columns,
  controlPins,
  density,
  selected,
  selectable,
  disabled,
  expanded,
  expandable,
  enableSelection,
  enableExpandableRows,
  onToggleSelected,
  onToggleExpanded,
  onRowClick,
  getRowProps,
  renderExpandedRow,
  renderRow,
}: DataTableRowProps<T>) {
  const detailId = useId();
  const context: RowContext<T> = { row, rowId, rowIndex };
  const isClickable = Boolean(onRowClick) && !disabled;

  const cells = (
    <>
      {enableExpandableRows && (
        <TableCell padding="checkbox" sx={getPinnedStyles(controlPins.expand)}>
          {expandable && (
            <IconButton
              size="small"
              aria-label={`${expanded ? 'Contraer' : 'Expandir'} fila ${label}`}
              aria-expanded={expanded}
              aria-controls={expanded ? detailId : undefined}
              onClick={() => onToggleExpanded(rowId)}
            >
              {expanded ? <KeyboardArrowDownIcon fontSize="small" /> : <KeyboardArrowRightIcon fontSize="small" />}
            </IconButton>
          )}
        </TableCell>
      )}
      {enableSelection && (
        <TableCell padding="checkbox" sx={getPinnedStyles(controlPins.select)}>
          <Checkbox
            size="small"
            checked={selected}
            disabled={!selectable}
            onChange={() => onToggleSelected(rowId)}
            slotProps={{ input: { 'aria-label': `Seleccionar fila ${label}` } }}
            sx={{ p: 0.5 }}
          />
        </TableCell>
      )}
      {columns.map((column) => (
        <DataTableCell key={column.def.id} column={column} density={density} {...context} />
      ))}
    </>
  );

  const renderStandardRow = () => {
    const { sx, onClick, onKeyDown, ...rowProps } = getRowProps?.(context) ?? {};

    const handleClick = (event: MouseEvent<HTMLTableRowElement>) => {
      onClick?.(event);
      if (isClickable && !isInteractiveTarget(event.target, event.currentTarget)) onRowClick?.(row);
    };
    const handleKeyDown = (event: KeyboardEvent<HTMLTableRowElement>) => {
      onKeyDown?.(event);
      const isRowFocused = event.target === event.currentTarget;
      if (!isClickable || !isRowFocused || (event.key !== 'Enter' && event.key !== ' ')) return;
      event.preventDefault();
      onRowClick?.(row);
    };

    return (
      <TableRow
        hover
        selected={selected}
        aria-disabled={disabled || undefined}
        tabIndex={isClickable ? 0 : undefined}
        {...rowProps}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        sx={[
          (theme) => getRowTint(theme, selected),
          isClickable && {
            cursor: 'pointer',
            '&:focus-visible': { outline: 2, outlineColor: 'primary.main', outlineOffset: -2 },
          },
          disabled && { '& > .MuiTableCell-root': { color: 'text.disabled' } },
          ...(Array.isArray(sx) ? sx : [sx]),
        ]}
      >
        {cells}
      </TableRow>
    );
  };

  return (
    <>
      {renderRow
        ? renderRow({ ...context, columns: columns.map(({ def }) => def), selected, disabled, expanded, cells })
        : renderStandardRow()}
      {expanded && expandable && (
        <TableRow id={detailId}>
          <TableCell colSpan={columns.length + Number(enableSelection) + 1} sx={{ bgcolor: 'action.hover' }}>
            {renderExpandedRow?.(context)}
          </TableCell>
        </TableRow>
      )}
    </>
  );
}

/** Memorizada: al seleccionar o expandir una fila solo se repinta esa fila. */
export const DataTableRow = memo(DataTableRowBase) as typeof DataTableRowBase;
