import CancelIcon from '@mui/icons-material/Cancel';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import type { ColumnDef, TableFilter } from '../types/dataTable.types';
import { formatFilterValue } from '../utils/filter.utils';

interface DataTableFilterChipsProps<T> {
  columns: ColumnDef<T>[];
  filters: TableFilter[];
  onClearFilter: (columnId: string) => void;
}

export function DataTableFilterChips<T>({ columns, filters, onClearFilter }: DataTableFilterChipsProps<T>) {
  if (filters.length === 0) return null;

  return (
    <Stack
      role="group"
      aria-label="Filtros aplicados"
      sx={{ flexDirection: 'row', flexWrap: 'wrap', gap: 1, px: 2, pb: 1.5 }}
    >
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
          />
        );
      })}
    </Stack>
  );
}
