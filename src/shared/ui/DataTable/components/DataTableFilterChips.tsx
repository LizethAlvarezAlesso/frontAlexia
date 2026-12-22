import CancelIcon from '@mui/icons-material/Cancel';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import type { ColumnDef, TableFilter } from '../types/dataTable.types';
import { formatFilterValue } from '../utils/filter.utils';

interface DataTableFilterChipsProps<T> {
  columns: ColumnDef<T>[];
  filters: TableFilter[];
  onClearFilter: (columnId: string) => void;
  /** Búsqueda aplicada; vacía no genera chip. */
  search?: string;
  onClearSearch?: () => void;
  /** Quita filtros y búsqueda. Sin él no aparece «Limpiar todos». */
  onClearAll?: () => void;
}

/** Un chip «Campo: valor» por filtro aplicado, removible, y «Limpiar todos». */
export function DataTableFilterChips<T>({
  columns,
  filters,
  onClearFilter,
  search = '',
  onClearSearch,
  onClearAll,
}: DataTableFilterChipsProps<T>) {
  const trimmedSearch = search.trim();
  const count = filters.length + (trimmedSearch !== '' ? 1 : 0);
  if (count === 0) return null;

  return (
    <Stack
      role="group"
      aria-label="Filtros aplicados"
      sx={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 1, px: 2, pb: 1.5 }}
    >
      {trimmedSearch !== '' && onClearSearch && (
        <Chip
          size="small"
          variant="outlined"
          label={`Búsqueda: ${trimmedSearch}`}
          onDelete={onClearSearch}
          deleteIcon={<CancelIcon titleAccess="Quitar búsqueda" />}
          sx={{ maxWidth: '100%' }}
        />
      )}
      {filters.map((filter) => {
        const column = columns.find(({ id }) => id === filter.columnId);
        const header = column?.header ?? filter.columnId;
        return (
          <Chip
            key={filter.columnId}
            size="small"
            variant="outlined"
            label={`${header}: ${formatFilterValue(filter, column?.filter || undefined)}`}
            onDelete={() => onClearFilter(filter.columnId)}
            deleteIcon={<CancelIcon titleAccess={`Quitar filtro ${header}`} />}
            sx={{ maxWidth: '100%' }}
          />
        );
      })}
      {onClearAll && count > 1 && (
        <Button size="small" variant="text" onClick={onClearAll}>
          Limpiar todos
        </Button>
      )}
    </Stack>
  );
}
