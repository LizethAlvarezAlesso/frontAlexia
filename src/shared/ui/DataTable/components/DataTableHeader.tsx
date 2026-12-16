import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import TableSortLabel from '@mui/material/TableSortLabel';
import Tooltip from '@mui/material/Tooltip';
import { visuallyHidden } from '@shared/theme';
import type { ColumnPin, TableColumn } from '../hooks/useTableColumns';
import type { DataTableDensity, SelectionMode, TableSort } from '../types/dataTable.types';
import { CELL_PADDING, getColumnLayout, getPinnedStyles, HEADER_BACKGROUND } from './dataTable.styles';

const ARIA_SORT = { asc: 'ascending', desc: 'descending' } as const;

interface DataTableHeaderProps<T> {
  columns: TableColumn<T>[];
  controlPins: { expand?: ColumnPin; select?: ColumnPin };
  density: DataTableDensity;
  enableSorting: boolean;
  sorting: TableSort[];
  onToggleSort: (columnId: string) => void;
  enableExpandableRows: boolean;
  enableSelection: boolean;
  selectionMode: SelectionMode;
  isPageSelected: boolean;
  isPagePartiallySelected: boolean;
  hasSelectableRows: boolean;
  onTogglePage: () => void;
}

export function DataTableHeader<T>({
  columns,
  controlPins,
  density,
  enableSorting,
  sorting,
  onToggleSort,
  enableExpandableRows,
  enableSelection,
  selectionMode,
  isPageSelected,
  isPagePartiallySelected,
  hasSelectableRows,
  onTogglePage,
}: DataTableHeaderProps<T>) {
  return (
    <TableRow>
      {enableExpandableRows && (
        <TableCell padding="checkbox" data-pinned={controlPins.expand?.side} sx={getPinnedStyles(controlPins.expand, HEADER_BACKGROUND)}>
          <Box component="span" sx={visuallyHidden}>
            Detalle
          </Box>
        </TableCell>
      )}
      {enableSelection && (
        <TableCell padding="checkbox" data-pinned={controlPins.select?.side} sx={getPinnedStyles(controlPins.select, HEADER_BACKGROUND)}>
          {selectionMode === 'multiple' ? (
            <Checkbox
              size="small"
              checked={isPageSelected}
              indeterminate={isPagePartiallySelected}
              disabled={!hasSelectableRows}
              onChange={onTogglePage}
              slotProps={{ input: { 'aria-label': 'Seleccionar todas las filas de la página' } }}
              sx={{ p: 0.5 }}
            />
          ) : (
            <Box component="span" sx={visuallyHidden}>
              Selección
            </Box>
          )}
        </TableCell>
      )}
      {columns.map(({ def, pin }) => {
        const direction = sorting.find(({ columnId }) => columnId === def.id)?.direction;
        const title = def.renderHeader?.({ column: def, sortDirection: direction }) ?? def.header;
        const label =
          enableSorting && def.sortable ? (
            <TableSortLabel
              active={direction !== undefined}
              direction={direction ?? 'asc'}
              onClick={() => onToggleSort(def.id)}
            >
              {title}
            </TableSortLabel>
          ) : (
            <span>{title}</span>
          );

        return (
          <TableCell
            key={def.id}
            align={def.align}
            aria-sort={direction && ARIA_SORT[direction]}
            data-pinned={pin?.side}
            sx={{
              ...CELL_PADDING[density],
              ...getColumnLayout(def),
              ...getPinnedStyles(pin, HEADER_BACKGROUND),
              whiteSpace: 'nowrap',
            }}
          >
            {def.headerTooltip ? (
              <Tooltip title={def.headerTooltip} describeChild>
                {label}
              </Tooltip>
            ) : (
              label
            )}
          </TableCell>
        );
      })}
    </TableRow>
  );
}
