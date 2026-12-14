import type { PaletteOptions } from '@mui/material/styles';
import { brandColors as c, statusTextColors } from '@shared/theme';

export const lightPalette: PaletteOptions = {
  primary: { main: c.primary, light: c.primaryLight, dark: c.primaryDark, contrastText: '#FFFFFF' },
  secondary: { main: c.secondary, contrastText: '#FFFFFF' },
  success: { main: c.success, dark: statusTextColors.light.success },
  error: { main: c.error, dark: statusTextColors.light.error },
  warning: { main: c.warning, dark: statusTextColors.light.warning },
  background: { default: c.backgroundLight, paper: c.surface },
  text: { primary: c.textPrimary, secondary: c.textSecondary },
  divider: c.border,
  statusText: statusTextColors.light,
};

export const darkPalette: PaletteOptions = {
  primary: { main: c.primaryLight, light: '#C4B5FD', dark: c.primary, contrastText: c.backgroundDark },
  secondary: { main: c.secondary, contrastText: '#FFFFFF' },
  success: { main: c.success },
  error: { main: c.error },
  warning: { main: c.warning },
  background: { default: c.backgroundDark, paper: '#121836' },
  text: { primary: '#E2E8F0', secondary: '#94A3B8' },
  divider: 'rgba(148, 163, 184, 0.2)',
  statusText: statusTextColors.dark,
};
