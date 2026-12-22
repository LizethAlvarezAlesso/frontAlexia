import Skeleton from '@mui/material/Skeleton';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import type { TableColumn } from '../hooks/useTableColumns';
import type { DataTableDensity } from '../types/dataTable.types';
import { CELL_PADDING, getColumnLayout, ROW_HEIGHT } from './dataTable.styles';

const MAX_ROWS = 25;

interface DataTableSkeletonProps<T> {
  columns: TableColumn<T>[];
  controlColumnCount: number;
  pageSize: number;
  density: DataTableDensity;
}

/** Reserva el alto de una página para que la tabla no salte al llegar los datos. */
export function DataTableSkeleton<T>({ columns, controlColumnCount, pageSize, density }: DataTableSkeletonProps<T>) {
  const rowCount = pageSize > 0 ? Math.min(pageSize, MAX_ROWS) : MAX_ROWS;

  return Array.from({ length: rowCount }, (_, rowIndex) => (
    <TableRow key={rowIndex} aria-hidden sx={{ height: ROW_HEIGHT[density] }}>
      {Array.from({ length: controlColumnCount }, (_, i) => (
        <TableCell key={`control-${i}`} padding="checkbox">
          <Skeleton variant="rounded" width={18} height={18} sx={{ mx: 'auto' }} />
        </TableCell>
      ))}
      {columns.map(({ def }) => (
        <TableCell key={def.id} align={def.align} sx={{ ...CELL_PADDING[density], ...getColumnLayout(def) }}>
          <Skeleton variant="text" />
        </TableCell>
      ))}
    </TableRow>
  ));
}
