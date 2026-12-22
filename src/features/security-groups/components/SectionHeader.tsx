import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

interface SectionHeaderProps {
  title: string;
  description: string;
  /** Total a mostrar junto al título; sin dato no se muestra. */
  count?: number;
  countLabel?: (count: number) => string;
  action?: ReactNode;
}

/** Encabezado de una pestaña del grupo: título, total, descripción y acción principal. */
export function SectionHeader({ title, description, count, countLabel, action }: SectionHeaderProps) {
  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 2, alignItems: { sm: 'flex-start' } }}>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Stack direction="row" sx={{ gap: 1, alignItems: 'center' }}>
          <Typography variant="subtitle1" component="h2" sx={{ fontWeight: 600 }}>
            {title}
          </Typography>
          {count !== undefined && (
            <Chip size="small" label={count} aria-label={countLabel?.(count) ?? String(count)} />
          )}
        </Stack>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {description}
        </Typography>
      </Box>
      {action}
    </Stack>
  );
}
