import { useId } from 'react';
import MenuItem from '@mui/material/MenuItem';
import Pagination from '@mui/material/Pagination';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { DataTableProps, PaginationContext } from '../types/dataTable.types';
import { withCurrentPageSize } from '../utils/pagination.utils';

const DEFAULT_OPTIONS = [10, 25, 50, 100] as const;

const PAGE_BUTTON_LABELS = {
  first: 'Ir a la primera página',
  previous: 'Ir a la página anterior',
  next: 'Ir a la página siguiente',
  last: 'Ir a la última página',
} as const;

const numberFormat = new Intl.NumberFormat('es-MX');

interface DataTablePaginationProps extends PaginationContext {
  rowsPerPageOptions?: DataTableProps<unknown>['rowsPerPageOptions'];
  /** Filas recibidas en la página actual. */
  rowCount: number;
}

/**
 * Pie de la tabla. Izquierda: rango y total real. Derecha: filas por página y navegación con la
 * página actual resaltada. Sin total conocido, una página incompleta revela que es la última.
 */
export function DataTablePagination({
  page,
  pageSize,
  totalRows,
  rowCount,
  rowsPerPageOptions = DEFAULT_OPTIONS,
  onPageChange,
  onPageSizeChange,
}: DataTablePaginationProps) {
  const sizeLabelId = useId();
  // Tamaño menor o igual a cero (convención de MUI: `-1`): una sola página con todo.
  const showAll = pageSize <= 0;
  const isLastKnownPage = showAll || rowCount < pageSize;
  const knownTotal = totalRows ?? (isLastKnownPage ? (showAll ? 0 : page * pageSize) + rowCount : undefined);
  const offset = showAll ? 0 : page * pageSize;

  const from = knownTotal === 0 ? 0 : offset + 1;
  const to =
    knownTotal === undefined ? offset + rowCount : showAll ? knownTotal : Math.min(offset + pageSize, knownTotal);
  const totalText = knownTotal === undefined ? `más de ${numberFormat.format(to)}` : numberFormat.format(knownTotal);
  const summary =
    knownTotal === 0
      ? 'Sin registros'
      : `Mostrando ${numberFormat.format(from)} – ${numberFormat.format(to)} de ${totalText} ${knownTotal === 1 ? 'registro' : 'registros'}`;

  // Sin total se ofrece hasta la página siguiente y se oculta «última».
  const pageCount =
    knownTotal === undefined ? page + 2 : showAll ? 1 : Math.max(1, Math.ceil(knownTotal / pageSize));

  return (
    <Stack
      direction="row"
      sx={{
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        columnGap: 2,
        rowGap: 1,
        px: 2,
        py: 1.25,
        borderTop: 1,
        borderColor: 'divider',
      }}
    >
      <Typography variant="body2" aria-live="polite" sx={{ color: 'text.secondary' }}>
        {summary}
      </Typography>

      <Stack direction="row" sx={{ alignItems: 'center', flexWrap: 'wrap', gap: { xs: 1, sm: 2 }, ml: 'auto' }}>
        <Stack direction="row" sx={{ alignItems: 'center', gap: 1 }}>
          <Typography id={sizeLabelId} variant="body2" sx={{ color: 'text.secondary', whiteSpace: 'nowrap' }}>
            Filas por página:
          </Typography>
          <Select
            size="small"
            value={pageSize}
            onChange={(event) => onPageSizeChange(Number(event.target.value))}
            labelId={sizeLabelId}
            sx={{ typography: 'body2', '& .MuiSelect-select': { py: 0.5, pl: 1.25 } }}
          >
            {withCurrentPageSize(rowsPerPageOptions, pageSize).map((option) => {
              const value = typeof option === 'number' ? option : option.value;
              const label = typeof option === 'number' ? option : option.label;
              return (
                <MenuItem dense key={value} value={value}>
                  {label}
                </MenuItem>
              );
            })}
          </Select>
        </Stack>

        <Pagination
          count={pageCount}
          page={Math.min(page + 1, pageCount)}
          onChange={(_, nextPage) => onPageChange(nextPage - 1)}
          color="primary"
          shape="rounded"
          size="small"
          showFirstButton
          showLastButton={knownTotal !== undefined}
          siblingCount={0}
          boundaryCount={1}
          getItemAriaLabel={(type, itemPage, selected) => {
            if (type === 'page') return `${selected ? 'Página actual, ' : 'Ir a la página '}${itemPage ?? ''}`;
            return type in PAGE_BUTTON_LABELS ? PAGE_BUTTON_LABELS[type as keyof typeof PAGE_BUTTON_LABELS] : '';
          }}
          sx={{ '& .MuiPaginationItem-root': { fontWeight: 500 }, '& .Mui-selected': { fontWeight: 600 } }}
        />
      </Stack>
    </Stack>
  );
}
