import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Breadcrumbs, type BreadcrumbItem } from '../Breadcrumbs/Breadcrumbs';

export interface PageHeaderProps {
  title: string;
  description?: string;
  /** Solo si la página no vive en el layout administrativo, cuyo encabezado ya las muestra. */
  breadcrumbs?: BreadcrumbItem[];
  /** Botones a la derecha (ej. "Nuevo cliente"). */
  actions?: ReactNode;
  /** Contenido adicional bajo el título: pestañas, filtros… */
  children?: ReactNode;
}

export function PageHeader({ title, description, breadcrumbs, actions, children }: PageHeaderProps) {
  return (
    <Box sx={{ mb: 3 }}>
      {breadcrumbs && (
        <Box sx={{ mb: 1 }}>
          <Breadcrumbs items={breadcrumbs} />
        </Box>
      )}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' }, gap: 2 }}
      >
        <div>
          <Typography variant="h5" component="h1">
            {title}
          </Typography>
          {description && (
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {description}
            </Typography>
          )}
        </div>
        {actions && (
          <Stack direction="row" sx={{ flexWrap: 'wrap', alignItems: 'center', gap: 1 }}>
            {actions}
          </Stack>
        )}
      </Stack>
      {children && <Box sx={{ mt: 2 }}>{children}</Box>}
    </Box>
  );
}
