import Avatar from '@mui/material/Avatar';
import { ModuleIconGlyph, type ModuleIcon } from '@features/modules';

/** Ícono del módulo (el mismo del menú), en un distintivo que marca la selección. */
export function ModuleBadge({ icon, selected = false }: { icon: ModuleIcon | null; selected?: boolean }) {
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
      <ModuleIconGlyph icon={icon} fontSize="small" />
    </Avatar>
  );
}
