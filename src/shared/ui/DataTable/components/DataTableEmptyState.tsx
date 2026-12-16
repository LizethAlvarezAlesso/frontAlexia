import Button from '@mui/material/Button';
import { EmptyState } from '../../EmptyState/EmptyState';
import type { EmptyStateContext } from '../types/dataTable.types';

interface DataTableEmptyStateProps extends EmptyStateContext {
  emptyMessage?: string;
  noResultsMessage?: string;
}

/** Distingue una tabla sin registros de una búsqueda sin coincidencias. */
export function DataTableEmptyState({
  hasActiveFilters,
  clearFilters,
  emptyMessage = 'No hay registros disponibles',
  noResultsMessage = 'No hay resultados para los filtros aplicados',
}: DataTableEmptyStateProps) {
  if (!hasActiveFilters) return <EmptyState title={emptyMessage} />;

  return (
    <EmptyState
      title={noResultsMessage}
      description="Prueba con otros criterios o quita los filtros."
      action={
        <Button size="small" variant="text" onClick={clearFilters}>
          Quitar filtros
        </Button>
      }
    />
  );
}
