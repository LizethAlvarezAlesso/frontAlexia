import { memo, useId, useMemo, type KeyboardEvent, type MouseEvent } from 'react';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import Checkbox from '@mui/material/Checkbox';
import IconButton from '@mui/material/IconButton';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import type { ColumnPin, TableColumn } from '../hooks/useTableColumns';
import type {
  DataTableDensity,
  DataTableProps,
  DataTableRowState,
  RowContext,
  RowId,
} from '../types/dataTable.types';
import { getPinnedStyles, getRowTint, ROW_HEIGHT } from './dataTable.styles';
import { DataTableCell } from './DataTableCell';
import { DataTableRowProgress } from './DataTableRowProgress';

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

/** El estado llega desarmado en primitivos para que `memo` compare valores, no objetos nuevos. */
interface RowStateProps {
  statePending: boolean;
  stateProgress: number | undefined;
  stateLabel: string | undefined;
  stateTone: DataTableRowState['tone'];
  stateDisabled: boolean;
  /** `getRowState` devolvió algo para esta fila. */
  hasState: boolean;
}

interface DataTableRowProps<T> extends Omit<RowContext<T>, 'rowState'>, DataTableRowOptions<T>, RowStateProps {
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
  selectable: selectableByRow,
  disabled: disabledByRow,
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
  statePending,
  stateProgress,
  stateLabel,
  stateTone,
  stateDisabled,
  hasState,
}: DataTableRowProps<T>) {
  const detailId = useId();
  const rowState = useMemo<DataTableRowState | undefined>(
    () =>
      hasState
        ? { pending: statePending, progress: stateProgress, label: stateLabel, tone: stateTone, disabled: stateDisabled }
        : undefined,
    [hasState, statePending, stateProgress, stateLabel, stateTone, stateDisabled],
  );
  const context: RowContext<T> = { row, rowId, rowIndex, rowState };
  const disabled = disabledByRow || stateDisabled;
  const selectable = selectableByRow && !stateDisabled;
  const isClickable = Boolean(onRowClick) && !disabled;
  // La barra va en la primera celda que no está fija: una celda fija (sticky) la encerraría.
  const progressColumnIndex = Math.max(0, columns.findIndex(({ pin }) => !pin));
  const progress = rowState?.pending ? <DataTableRowProgress state={rowState} rowLabel={label} /> : null;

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
      {columns.map((column, index) => (
        <DataTableCell
          key={column.def.id}
          column={column}
          density={density}
          {...context}
          overlay={index === progressColumnIndex ? progress : undefined}
        />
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
        aria-busy={rowState?.pending || undefined}
        tabIndex={isClickable ? 0 : undefined}
        {...rowProps}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        sx={[
          { height: ROW_HEIGHT[density], position: 'relative' },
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
