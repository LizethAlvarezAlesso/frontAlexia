import type { ReactNode } from 'react';
import SearchOffOutlined from '@mui/icons-material/SearchOffOutlined';
import Button from '@mui/material/Button';
import { EmptyState } from '../../EmptyState/EmptyState';
import type { EmptyStateContext } from '../types/dataTable.types';

interface DataTableEmptyStateProps extends EmptyStateContext {
  emptyMessage?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
  noResultsMessage?: string;
}

/** Distingue una tabla sin registros de una búsqueda sin coincidencias. */
export function DataTableEmptyState({
  hasActiveFilters,
  clearFilters,
  emptyMessage = 'No hay registros disponibles',
  emptyDescription,
  emptyAction,
  noResultsMessage = 'No hay resultados para los filtros aplicados',
}: DataTableEmptyStateProps) {
  if (!hasActiveFilters) return <EmptyState title={emptyMessage} description={emptyDescription} action={emptyAction} />;

  return (
    <EmptyState
      title={noResultsMessage}
      icon={<SearchOffOutlined fontSize="large" />}
      description="Prueba con otros criterios o limpia los filtros y la búsqueda."
      action={
        <Button size="small" variant="text" onClick={clearFilters}>
          Quitar filtros
        </Button>
      }
    />
  );
}
