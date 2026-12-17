import type { Theme } from '@mui/material/styles';

/** Tarjeta seleccionable del panel de apariencia: borde grueso y color primario al estar elegida. */
export const optionStyles = (selected: boolean) => (theme: Theme) => ({
  display: 'flex',
  flexDirection: 'column' as const,
  alignItems: 'stretch',
  minHeight: theme.alexia.layout.touchTarget,
  p: 1,
  borderRadius: `${theme.alexia.radius.sm}px`,
  border: 2,
  borderColor: selected ? 'primary.main' : 'divider',
  bgcolor: 'background.paper',
  color: 'text.primary',
  transition: theme.transitions.create(['border-color', 'background-color'], {
    duration: theme.alexia.motion.duration.hover,
  }),
  '&:hover': { borderColor: selected ? 'primary.main' : 'text.secondary' },
  '&.Mui-focusVisible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: 2 },
});
