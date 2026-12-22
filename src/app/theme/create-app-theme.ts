import { createTheme, type Shadows, type Theme } from '@mui/material/styles';
import { alexiaTokens, elevation, motion, radius } from '@shared/theme';
import { components } from './components';
import { createSchemePalette } from './palette';
import { DEFAULT_PALETTE_ID, THEME_PALETTES } from './palettes';
import type { ThemePaletteId } from './types';
import { typography } from './typography';

const baseShadows = createTheme().shadows;

/** Sombras suaves de Alexia en los primeros niveles; el resto conserva la escala de MUI. */
const shadows = baseShadows.map((shadow, level) => {
  if (level === 1) return elevation.sm;
  if (level === 2) return elevation.md;
  if (level >= 3 && level <= 8) return elevation.lg;
  return shadow;
}) as Shadows;

export interface CreateAppThemeOptions {
  palette: ThemePaletteId;
  /**
   * Prefijo de las variables CSS. Solo cambia para un tema anidado que debe convivir con el
   * principal (la identidad fija del login); el predeterminado es el de MUI.
   */
  cssVarPrefix?: string;
}

const cache = new Map<string, Theme>();

/**
 * Tema de la app para una paleta. Tipografía, espaciado, breakpoints, sombras y overrides son
 * comunes; solo cambian los colores. El modo claro/oscuro no crea otro tema: lo resuelven las
 * variables CSS de `colorSchemes`. Cada combinación se construye una sola vez.
 */
export function createAppTheme({ palette, cssVarPrefix }: CreateAppThemeOptions): Theme {
  const key = `${palette}:${cssVarPrefix ?? ''}`;
  const cached = cache.get(key);
  if (cached) return cached;

  const definition = THEME_PALETTES[palette];
  const theme = createTheme({
    cssVariables: { colorSchemeSelector: 'class', ...(cssVarPrefix ? { cssVarPrefix } : {}) },
    colorSchemes: {
      light: { palette: createSchemePalette(definition, 'light') },
      dark: { palette: createSchemePalette(definition, 'dark') },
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
  cache.set(key, theme);
  return theme;
}

/** Tema con la paleta Alexia: identidad de marca (login) y valor inicial. */
export const defaultTheme = createAppTheme({ palette: DEFAULT_PALETTE_ID });
