/**
 * Tokens visuales de Alexia. Son la fuente única de verdad del sistema de diseño:
 * app/theme los convierte en el Theme de MUI y los componentes los leen desde
 * el Theme (palette.* o theme.alexia.*), nunca como valores sueltos.
 */
export const brandColors = {
  /** Azul principal del manual de marca. */
  primary: '#0E3B57',
  primaryLight: '#477C99',
  primaryDark: '#082536',
  /** Gris principal del manual de marca: superficies y acentos, no texto sobre fondo claro. */
  secondary: '#B4B4B4',
  /** Panel de marca oscuro: el azul principal (fondo de la versión negativa del logotipo). */
  backgroundDark: '#0E3B57',
  backgroundLight: '#F8FAFC',
  surface: '#FFFFFF',
  textPrimary: '#0F172A',
  textSecondary: '#64748B',
  border: '#E2E8F0',
  success: '#22C55E',
  error: '#EF4444',
  warning: '#F59E0B',
} as const;

/**
 * Variantes de los colores de estado aptas para TEXTO pequeño (contraste ≥ 4.5:1, WCAG AA).
 * Los colores base de estado se reservan para bordes, iconos y barras.
 */
export const statusTextColors = {
  light: { success: '#15803D', error: '#B91C1C', warning: '#B45309' },
  dark: { success: '#4ADE80', error: '#FCA5A5', warning: '#FCD34D' },
} as const;

export const radius = { sm: 8, md: 12, lg: 16 } as const;

export const motion = {
  duration: {
    field: 180,
    page: 350,
    enter: 400,
    /** Expandir y colapsar el menú lateral. */
    layout: 220,
    /** Entrada del contenido al cambiar de módulo. */
    module: 220,
    hover: 150,
  },
  easing: {
    out: 'cubic-bezier(0.22, 1, 0.36, 1)',
    inOut: 'cubic-bezier(0.65, 0, 0.35, 1)',
  },
  /** Desplazamientos de entrada; en móvil se reducen. */
  distance: { enter: 12, page: 24, pageCompact: 8, module: 8 },
} as const;

export const elevation = {
  sm: '0 1px 2px rgba(15, 23, 42, 0.06), 0 1px 3px rgba(15, 23, 42, 0.04)',
  md: '0 4px 12px -2px rgba(15, 23, 42, 0.08), 0 2px 4px -2px rgba(15, 23, 42, 0.05)',
  lg: '0 16px 40px -12px rgba(15, 23, 42, 0.18)',
  primary: '0 10px 24px -8px rgba(14, 59, 87, 0.45)',
  focusRing: '0 0 0 4px rgba(14, 59, 87, 0.18)',
  errorRing: '0 0 0 4px rgba(239, 68, 68, 0.15)',
} as const;

export const gradients = {
  brand: `linear-gradient(135deg, ${brandColors.primaryLight} 0%, ${brandColors.primary} 55%, ${brandColors.primaryDark} 100%)`,
  /**
   * Brillos discretos: el texto claro conserva ≥ 4.5:1 (AA) aun donde se superponen con los de
   * `TechBackdrop`.
   */
  brandPanel: `radial-gradient(120% 80% at 0% 0%, rgba(63, 116, 145, 0.32) 0%, rgba(14, 59, 87, 0) 60%),
    radial-gradient(90% 70% at 100% 100%, rgba(180, 180, 180, 0.14) 0%, rgba(14, 59, 87, 0) 55%),
    ${brandColors.backgroundDark}`,
  /** Panel de marca en versión discreta, para superficies de trabajo como el menú lateral. */
  sidebar: `radial-gradient(140% 40% at 0% 0%, rgba(63, 116, 145, 0.22) 0%, rgba(14, 59, 87, 0) 70%),
    ${brandColors.backgroundDark}`,
  glowPrimary: 'radial-gradient(circle, rgba(63, 116, 145, 0.35) 0%, rgba(63, 116, 145, 0) 70%)',
  glowSecondary: 'radial-gradient(circle, rgba(180, 180, 180, 0.2) 0%, rgba(180, 180, 180, 0) 70%)',
} as const;

/** Elementos decorativos del panel de marca. */
export const decorative = {
  dotGrid: 'radial-gradient(rgba(141, 187, 213, 0.16) 1px, transparent 1px)',
  dotGridSize: '28px 28px',
  dotGridMask: 'radial-gradient(ellipse 80% 60% at 30% 30%, #000 20%, transparent 75%)',
  waveStrokes: ['rgba(141, 187, 213, 0.55)', 'rgba(180, 180, 180, 0.35)', 'rgba(71, 124, 153, 0.4)'],
  particle: 'rgba(181, 212, 229, 0.9)',
} as const;

export const layout = {
  authFormMaxWidth: 420,
  authFormMaxWidthTablet: 440,
  touchTarget: 44,
  sidebarWidth: 256,
  sidebarCollapsedWidth: 72,
  headerHeight: 64,
  contentMaxWidth: 1600,
} as const;

/** Texto sobre el panel oscuro de marca (contraste AA sobre backgroundDark). */
export const onDarkText = {
  primary: '#FFFFFF',
  secondary: '#C4C9DE',
  // Sobre el azul principal y sus brillos: ≥ 4.5:1 (el anterior bastaba solo sobre fondos casi negros).
  muted: '#B4C0CC',
} as const;

export const alexiaTokens = {
  colors: brandColors,
  onDarkText,
  radius,
  motion,
  elevation,
  gradients,
  decorative,
  layout,
} as const;

export type AlexiaTokens = typeof alexiaTokens;
