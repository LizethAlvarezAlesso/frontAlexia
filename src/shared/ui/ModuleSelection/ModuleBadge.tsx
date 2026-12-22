import type { ReactNode } from 'react';
import ViewModuleOutlined from '@mui/icons-material/ViewModuleOutlined';
import Avatar from '@mui/material/Avatar';

/** Ícono del módulo en un distintivo que marca la selección. */
export function ModuleBadge({ icon, selected = false }: { icon?: ReactNode; selected?: boolean }) {
  return (
    <Avatar
      aria-hidden
      variant="rounded"
      sx={(theme) => ({
        width: 28,
        height: 28,
        bgcolor: selected ? 'primary.main' : 'action.selected',
        color: selected ? 'primary.contrastText' : 'text.secondary',
        transition: theme.transitions.create(['background-color', 'color'], {
          duration: theme.transitions.duration.shorter,
        }),
      })}
    >
      {icon ?? <ViewModuleOutlined fontSize="small" />}
    </Avatar>
  );
}
