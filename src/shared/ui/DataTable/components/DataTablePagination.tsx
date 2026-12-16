import TablePagination from '@mui/material/TablePagination';
import type { DataTableProps, PaginationContext } from '../types/dataTable.types';
import { withCurrentPageSize } from '../utils/pagination.utils';

const DEFAULT_OPTIONS = [10, 25, 50, 100] as const;

const PAGE_BUTTON_LABELS = {
  first: 'Ir a la primera página',
  previous: 'Ir a la página anterior',
  next: 'Ir a la página siguiente',
  last: 'Ir a la última página',
} as const;

interface DataTablePaginationProps extends PaginationContext {
  rowsPerPageOptions?: DataTableProps<unknown>['rowsPerPageOptions'];
  /** Filas recibidas en la página actual. */
  rowCount: number;
}

export function DataTablePagination({
  page,
  pageSize,
  totalRows,
  rowCount,
  rowsPerPageOptions = DEFAULT_OPTIONS,
  onPageChange,
  onPageSizeChange,
}: DataTablePaginationProps) {
  // Sin total, una página incompleta revela que es la última; si está llena, puede haber más (-1).
  const isLastKnownPage = rowCount < pageSize;
  const count = totalRows ?? (isLastKnownPage ? page * pageSize + rowCount : -1);

  return (
    <TablePagination
      component="div"
      count={count}
      page={count === 0 ? 0 : page}
      rowsPerPage={pageSize}
      rowsPerPageOptions={withCurrentPageSize(rowsPerPageOptions, pageSize)}
      onPageChange={(_, nextPage) => onPageChange(nextPage)}
      onRowsPerPageChange={(event) => onPageSizeChange(Number(event.target.value))}
      showFirstButton
      showLastButton={count !== -1}
      labelRowsPerPage="Filas por página"
      labelDisplayedRows={({ from, to, count: total }) =>
        `${from}–${to} de ${total === -1 ? `más de ${to}` : total}`
      }
      getItemAriaLabel={(type) => PAGE_BUTTON_LABELS[type]}
      // En móvil los controles pasan a otra línea en lugar de salirse de la tabla.
      sx={(theme) => ({
        [theme.breakpoints.down('sm')]: {
          '& .MuiTablePagination-toolbar': { flexWrap: 'wrap', justifyContent: 'flex-end', px: 1 },
          '& .MuiTablePagination-spacer, & .MuiTablePagination-selectLabel': { display: 'none' },
          '& .MuiTablePagination-input': { ml: 0, mr: 1 },
          '& .MuiTablePagination-actions': { ml: 1 },
        },
      })}
    />
  );
}
