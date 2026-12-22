import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import { ErrorState } from '../feedback/ErrorState';
import { LoadingState } from '../feedback/LoadingState';
import { PageHeader, type PageHeaderProps } from '../PageHeader/PageHeader';

export interface ModulePageLayoutProps extends Omit<PageHeaderProps, 'children'> {
  /** Indicadores: cada hijo ocupa una celda de la cuadrícula. */
  stats?: ReactNode;
  /** Barra de búsqueda y filtros del módulo. */
  filters?: ReactNode;
  loading?: boolean;
  error?: unknown;
  onRetry?: () => void;
  /** Si se define, reemplaza al contenido (p. ej. un EmptyState). */
  empty?: ReactNode;
  children: ReactNode;
}

/**
 * Estructura común de los módulos administrativos. No conoce ninguna entidad.
 * Si el contenido es una DataTable, deja que ella muestre carga, error y vacío.
 */
export function ModulePageLayout({
  stats,
  filters,
  loading = false,
  error,
  onRetry,
  empty,
  children,
  ...header
}: ModulePageLayoutProps) {
  const renderContent = () => {
    if (error) {
      return (
        <Paper>
          <ErrorState error={error} onRetry={onRetry} />
        </Paper>
      );
    }
    if (loading) return <LoadingState />;
    if (empty) return <Paper>{empty}</Paper>;
    return children;
  };

  return (
    <>
      <PageHeader {...header} />
      <Stack sx={{ gap: 3 }}>
        {stats && (
          <Box
            sx={{
              display: 'grid',
              gap: 2,
              gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', lg: 'repeat(4, 1fr)' },
            }}
          >
            {stats}
          </Box>
        )}
        {filters && (
          <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ flexWrap: 'wrap', alignItems: { sm: 'center' }, gap: 1.5 }}>
            {filters}
          </Stack>
        )}
        {renderContent()}
      </Stack>
    </>
  );
}
