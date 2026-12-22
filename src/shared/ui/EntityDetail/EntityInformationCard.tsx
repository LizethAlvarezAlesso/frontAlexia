import type { ReactNode } from 'react';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { KeyValueList, type KeyValueItem, type KeyValueListProps } from '../KeyValueList/KeyValueList';

export interface EntityInformationCardProps {
  title: string;
  items: readonly KeyValueItem[];
  /** Acción en el encabezado de la tarjeta (p. ej. «Editar»). */
  action?: ReactNode;
  /** Distribución de los datos (ver `KeyValueList`). */
  layout?: KeyValueListProps['layout'];
}

/** Datos de una entidad en una tarjeta de solo lectura. */
export function EntityInformationCard({ title, items, action, layout }: EntityInformationCardProps) {
  return (
    <Paper variant="outlined" sx={{ p: { xs: 2, sm: 2.5 }, height: '100%' }}>
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', gap: 1, mb: layout === 'grid' ? 2 : 1 }}>
        <Typography variant="subtitle1" component="h2" sx={{ fontWeight: 600 }}>
          {title}
        </Typography>
        {action}
      </Stack>
      <KeyValueList items={items} layout={layout} />
    </Paper>
  );
}
