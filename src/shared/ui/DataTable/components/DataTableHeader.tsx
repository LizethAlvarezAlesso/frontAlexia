import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import TableSortLabel from '@mui/material/TableSortLabel';
import Tooltip from '@mui/material/Tooltip';
import { visuallyHidden } from '@shared/theme';
import type { ColumnPin, TableColumn } from '../hooks/useTableColumns';
import type {
  ColumnDef,
  DataTableDensity,
  FilterValue,
  HeaderMode,
  SelectionMode,
  TableFilter,
  TableSort,
} from '../types/dataTable.types';
import {
  CELL_PADDING,
  getColumnLayout,
  getPinEdgeClass,
  getPinnedStyles,
  HEADER_BACKGROUND,
  HEADER_ROW_HEIGHT,
} from './dataTable.styles';
import { SmartColumnHeader } from './SmartColumnHeader';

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
  /** `smart`: los filtros de encabezado viven en el título. `default`: solo títulos y orden. */
  headerMode: HeaderMode;
  filters: TableFilter[];
  isHeaderFilter: (column: ColumnDef<T>) => boolean;
  getControlKey: (columnId: string) => string;
  onFilterChange: (column: ColumnDef<T>, value: FilterValue | undefined) => void;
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
  headerMode,
  filters,
  isHeaderFilter,
  getControlKey,
  onFilterChange,
}: DataTableHeaderProps<T>) {
  return (
    <TableRow sx={{ height: HEADER_ROW_HEIGHT[density] }}>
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
        const isSortable = enableSorting && Boolean(def.sortable);
        const smartFilter = headerMode === 'smart' && def.filter && isHeaderFilter(def) ? def.filter : undefined;
        const label = smartFilter ? (
          <>
            {/* El título sigue siendo el nombre accesible de la columna aunque se vea el valor. */}
            <Box component="span" sx={visuallyHidden}>
              {def.header}
            </Box>
            <SmartColumnHeader
              column={def}
              config={smartFilter}
              filter={filters.find(({ columnId }) => columnId === def.id)}
              controlKey={getControlKey(def.id)}
              onFilterChange={(value) => onFilterChange(def, value)}
              sortable={isSortable}
              sortDirection={direction}
              onToggleSort={() => onToggleSort(def.id)}
            />
          </>
        ) :
          isSortable ? (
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
            className={getPinEdgeClass(pin)}
            sx={{
              ...CELL_PADDING[density],
              ...getColumnLayout(def),
              ...getPinnedStyles(pin, HEADER_BACKGROUND),
              ...(smartFilter && { px: { xs: 0.5, sm: 1 }, py: 0.5, minWidth: def.minWidth ?? 140 }),
              whiteSpace: 'nowrap',
              color: 'text.primary',
              '&:hover .DataTable-sortButton, &:focus-within .DataTable-sortButton': { opacity: 1 },
              textTransform: 'none',
              '& .MuiTableSortLabel-root:hover, & .MuiTableSortLabel-root.Mui-active': { color: 'primary.main' },
              '& .MuiTableSortLabel-root:focus-visible': {
                outline: 2,
                outlineColor: 'primary.main',
                outlineOffset: 2,
                borderRadius: 0.5,
              },
            }}
          >
            {def.headerTooltip && !smartFilter ? (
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
