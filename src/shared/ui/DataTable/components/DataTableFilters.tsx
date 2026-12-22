import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import { FilterControl } from '../filters/FilterControl';
import type { ColumnPin, TableColumn } from '../hooks/useTableColumns';
import type { ColumnDef, DataTableDensity, FilterValue, TableFilter } from '../types/dataTable.types';
import { CELL_PADDING, getColumnDisplay, HEADER_BACKGROUND, getPinnedStyles } from './dataTable.styles';

interface DataTableFiltersProps<T> {
  /** La columna filtra desde el encabezado (y no desde la toolbar o el panel). */
  isHeaderFilter: (column: ColumnDef<T>) => boolean;
  columns: TableColumn<T>[];
  controlPins: { expand?: ColumnPin; select?: ColumnPin };
  density: DataTableDensity;
  enableExpandableRows: boolean;
  enableSelection: boolean;
  filters: TableFilter[];
  visible: boolean;
  getControlKey: (columnId: string) => string;
  onFilterChange: (column: ColumnDef<T>, value: FilterValue | undefined) => void;
}

/** Segunda fila del encabezado. Al ocultarla sigue montada para no perder lo que se está escribiendo. */
export function DataTableFilters<T>({
  isHeaderFilter,
  columns,
  controlPins,
  density,
  enableExpandableRows,
  enableSelection,
  filters,
  visible,
  getControlKey,
  onFilterChange,
}: DataTableFiltersProps<T>) {
  return (
    <TableRow aria-label="Filtros por columna" sx={{ display: visible ? undefined : 'none' }}>
      {enableExpandableRows && (
        <TableCell component="td" padding="checkbox" sx={getPinnedStyles(controlPins.expand, HEADER_BACKGROUND)} />
      )}
      {enableSelection && <TableCell component="td" padding="checkbox" sx={getPinnedStyles(controlPins.select, HEADER_BACKGROUND)} />}
      {columns.map(({ def, pin }) => (
        <TableCell
          key={def.id}
          component="td"
          sx={{
            ...CELL_PADDING[density],
            ...getColumnDisplay(def),
            ...getPinnedStyles(pin, HEADER_BACKGROUND),
            pt: 0,
            pb: 1,
            verticalAlign: 'top',
          }}
        >
          {def.filter && isHeaderFilter(def) && (
            <FilterControl
              key={getControlKey(def.id)}
              config={def.filter}
              label={def.header}
              value={filters.find(({ columnId }) => columnId === def.id)?.value}
              onChange={(value) => onFilterChange(def, value)}
            />
          )}
        </TableCell>
      ))}
    </TableRow>
  );
}
