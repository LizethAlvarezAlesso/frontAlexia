import type { PaletteOptions } from '@mui/material/styles';
import {
  alexiaTokens,
  brandColors as c,
  onDarkText,
  statusTextColors,
  type BrandSurfaceTokens,
  type SidebarTokens,
} from '@shared/theme';
import type { ThemeMode, ThemePaletteDefinition } from './types';

/** Texto secundario en modo claro: ≥ 4.5:1 también sobre los fondos con tinte de cada paleta. */
const LIGHT_TEXT_SECONDARY = '#556070';

/** `#RRGGBB` → `rgba(r, g, b, a)`. */
function withAlpha(hex: string, alpha: number): string {
  const [r, g, b] = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Tokens del menú lateral de una paleta. Iguales en claro y oscuro: el menú siempre es oscuro.
 * Contraste en el peor caso (fondo + brillos de `TechBackdrop` en intensidad `subtle`), WCAG 2.2 AA:
 * secundario ≥ 5.2:1, deshabilitado ≥ 4.5:1, activo (blanco sobre `sidebarActive` o el primario claro) ≥ 5.1:1.
 */
export function createSidebarTokens(definition: ThemePaletteDefinition): SidebarTokens {
  return {
    background: definition.sidebar,
    glow: withAlpha(definition.light.primary, 0.22),
    text: onDarkText.primary,
    textSecondary: onDarkText.secondary,
    icon: onDarkText.secondary,
    activeBackground: definition.sidebarActive ?? definition.light.primary,
    activeText: '#FFFFFF',
    activeIcon: '#FFFFFF',
    hoverBackground: 'rgba(255, 255, 255, 0.08)',
    divider: 'rgba(255, 255, 255, 0.08)',
    // ≥ 4.5:1 aun bajo los brillos del fondo tecnológico.
    disabledText: '#A9B0CA',
    // Primario del modo oscuro: claro, visible sobre la superficie del menú.
    focusRing: definition.dark.primary,
  };
}

/**
 * Fondo de marca de una paleta. Alexia usa los valores de marca de `alexiaTokens` (identidad del
 * login); las demás repiten la misma composición con su fondo oscuro y sus primarios.
 */
export function createBrandSurfaceTokens(definition: ThemePaletteDefinition): BrandSurfaceTokens {
  if (definition.id === 'alexia') {
    const { gradients, decorative } = alexiaTokens;
    const [waveStroke1, waveStroke2, waveStroke3] = decorative.waveStrokes;
    return {
      background: gradients.brandPanel,
      dotGrid: decorative.dotGrid,
      glowPrimary: gradients.glowPrimary,
      glowSecondary: gradients.glowSecondary,
      waveStroke1,
      waveStroke2,
      waveStroke3,
      particle: decorative.particle,
    };
  }
  const base = definition.sidebar;
  const strong = definition.light.primary;
  const soft = definition.dark.primary;
  return {
    background: `radial-gradient(120% 80% at 0% 0%, ${withAlpha(strong, 0.32)} 0%, ${withAlpha(base, 0)} 60%),
    radial-gradient(90% 70% at 100% 100%, ${withAlpha(soft, 0.22)} 0%, ${withAlpha(base, 0)} 55%),
    ${base}`,
    dotGrid: `radial-gradient(${withAlpha(soft, 0.16)} 1px, transparent 1px)`,
    glowPrimary: `radial-gradient(circle, ${withAlpha(strong, 0.55)} 0%, ${withAlpha(strong, 0)} 70%)`,
    glowSecondary: `radial-gradient(circle, ${withAlpha(soft, 0.4)} 0%, ${withAlpha(soft, 0)} 70%)`,
    waveStroke1: withAlpha(soft, 0.55),
    waveStroke2: withAlpha(definition.light.secondary, 0.35),
    waveStroke3: withAlpha(strong, 0.3),
    particle: withAlpha(definition.dark.secondary, 0.9),
  };
}

/**
 * Paleta de MUI para una paleta corporativa y un modo. Los colores de estado (success, error,
 * warning, info) no cambian con la paleta: conservan su significado.
 */
export function createSchemePalette(definition: ThemePaletteDefinition, mode: ThemeMode): PaletteOptions {
  const scheme = definition[mode];
  const isDark = mode === 'dark';
  return {
    primary: { main: scheme.primary, contrastText: scheme.primaryContrastText },
    secondary: { main: scheme.secondary, contrastText: scheme.secondaryContrastText },
    success: isDark ? { main: c.success } : { main: c.success, dark: statusTextColors.light.success },
    error: isDark ? { main: c.error } : { main: c.error, dark: statusTextColors.light.error },
    warning: isDark ? { main: c.warning } : { main: c.warning, dark: statusTextColors.light.warning },
    background: { default: scheme.background, paper: scheme.paper },
    text: isDark
      ? { primary: '#E2E8F0', secondary: '#94A3B8' }
      : { primary: c.textPrimary, secondary: LIGHT_TEXT_SECONDARY },
    divider: isDark ? 'rgba(148, 163, 184, 0.2)' : c.border,
    statusText: isDark ? statusTextColors.dark : statusTextColors.light,
    sidebar: createSidebarTokens(definition),
    brandSurface: createBrandSurfaceTokens(definition),
  };
}
