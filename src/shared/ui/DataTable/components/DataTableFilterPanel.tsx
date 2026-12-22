import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { FilterControl } from '../filters/FilterControl';
import type { ColumnDef, FilterValue, TableFilter } from '../types/dataTable.types';

export interface DataTableFilterFieldsProps<T> {
  /** Columnas cuyo filtro se muestra aquí; todas tienen `filter`. */
  columns: ColumnDef<T>[];
  filters: TableFilter[];
  getControlKey: (columnId: string) => string;
  onFilterChange: (column: ColumnDef<T>, value: FilterValue | undefined) => void;
  /** `inline`: en fila, ancho fijo (toolbar). `grid`: rejilla adaptable (panel, cajón). */
  layout: 'inline' | 'grid';
}

/** Filtros fuera del encabezado: cada control con su título visible encima. */
export function DataTableFilterFields<T>({
  columns,
  filters,
  getControlKey,
  onFilterChange,
  layout,
}: DataTableFilterFieldsProps<T>) {
  return (
    <Box
      sx={
        layout === 'inline'
          ? { display: 'flex', flexWrap: 'wrap', gap: 1.5, alignItems: 'flex-end' }
          : { display: 'grid', gap: 2, gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 220px), 1fr))' }
      }
    >
      {columns.map((column) =>
        column.filter ? (
          <Box
            key={column.id}
            sx={{
              minWidth: 0,
              ...(layout === 'inline' && { width: 200 }),
              '& .MuiFormControl-root, & .MuiTextField-root, & .MuiAutocomplete-root': { width: '100%' },
            }}
          >
            <Typography
              variant="caption"
              component="div"
              aria-hidden
              sx={{ color: 'text.secondary', fontWeight: 600, mb: 0.5 }}
            >
              {column.header}
            </Typography>
            <FilterControl
              key={getControlKey(column.id)}
              config={column.filter}
              label={column.header}
              value={filters.find(({ columnId }) => columnId === column.id)?.value}
              onChange={(value) => onFilterChange(column, value)}
            />
          </Box>
        ) : null,
      )}
    </Box>
  );
}
