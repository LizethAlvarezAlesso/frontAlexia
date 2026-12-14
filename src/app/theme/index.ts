import { createTheme, type Shadows } from '@mui/material/styles';
import { alexiaTokens, elevation, motion, radius } from '@shared/theme';
import { components } from './components';
import { darkPalette, lightPalette } from './palette';
import { typography } from './typography';

const baseShadows = createTheme().shadows;

/** Sombras suaves de Alexia en los primeros niveles; el resto conserva la escala de MUI. */
const shadows = baseShadows.map((shadow, level) => {
  if (level === 1) return elevation.sm;
  if (level === 2) return elevation.md;
  if (level >= 3 && level <= 8) return elevation.lg;
  return shadow;
}) as Shadows;

/**
 * Tema único de la app. Cambia colores, tipografía o el estilo de un
 * componente MUI aquí, no con `sx` en cada pantalla.
 */
export const theme = createTheme({
  cssVariables: { colorSchemeSelector: 'class' },
  colorSchemes: {
    light: { palette: lightPalette },
    dark: { palette: darkPalette },
  },
  breakpoints: { values: { xs: 0, sm: 600, md: 900, lg: 1200, xl: 1536 } },
  spacing: 8,
  shape: { borderRadius: radius.sm },
  shadows,
  transitions: {
    easing: { easeOut: motion.easing.out, easeInOut: motion.easing.inOut },
    duration: { shortest: 150, shorter: motion.duration.field, short: 250, standard: 300 },
  },
  typography,
  components,
  alexia: alexiaTokens,
});
