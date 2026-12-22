import type { CSSObject, Theme } from '@mui/material/styles';

/**
 * Tokens visuales de Alexia AI (Neural Glass), derivados del Theme activo: cambian solos con la
 * paleta y el modo. Las paletas llegan como variables CSS, por eso se usa `theme.alpha()`.
 */
const palette = (theme: Theme) => (theme.vars ?? theme).palette;

/**
 * Sombra neutra (no es color de marca). `common.black`/`common.white` no tienen canal en las
 * variables CSS del tema: con `theme.alpha()` producirían un color inválido.
 */
const shadow = (opacity: number) => `rgba(0, 0, 0, ${String(opacity)})`;

const NO_BACKDROP = '@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)))';

/** Desenfoque único del panel (nunca por mensaje ni animado). */
const blur = (px: number) => ({
  backdropFilter: `blur(${String(px)}px) saturate(140%)`,
  WebkitBackdropFilter: `blur(${String(px)}px) saturate(140%)`,
});

/** Reflejo superior: línea de luz en el borde de arriba. */
// En claro la luz es el blanco del papel; en oscuro, el tono claro del texto.
export const innerHighlight = (theme: Theme, strength = 1) =>
  `inset 0 1px 0 ${theme.alpha(palette(theme).background.paper, 0.9 * strength)}`;
const innerHighlightDark = (theme: Theme, strength = 1) =>
  `inset 0 1px 0 ${theme.alpha(palette(theme).text.primary, 0.12 * strength)}`;

export type PanelVariant = 'floating' | 'sheet' | 'fullscreen';

/** Contenedor de cristal. En móvil es casi opaco y sin sombra exterior. */
export function glassPanel(theme: Theme, variant: PanelVariant): CSSObject {
  const p = palette(theme);
  const opaque = variant === 'fullscreen';
  return {
    position: 'relative',
    overflow: 'hidden',
    isolation: 'isolate',
    backgroundImage: 'none',
    backgroundColor: theme.alpha(p.background.paper, opaque ? 0.96 : 0.82),
    ...blur(opaque ? 16 : 22),
    border: opaque ? 0 : `1px solid ${theme.alpha(p.primary.main, 0.22)}`,
    boxShadow: opaque
      ? 'none'
      : `0 24px 56px -16px ${shadow(0.18)}, 0 0 32px -4px ${theme.alpha(p.primary.main, 0.18)}, ${innerHighlight(theme)}`,
    ...theme.applyStyles('dark', {
      backgroundColor: theme.alpha(p.background.paper, opaque ? 0.95 : 0.74),
      border: opaque ? 0 : `1px solid ${theme.alpha(p.primary.light, 0.22)}`,
      boxShadow: opaque
        ? 'none'
        : `0 24px 56px -16px ${shadow(0.55)}, 0 0 40px -6px ${theme.alpha(p.primary.main, 0.32)}, ${innerHighlightDark(theme)}`,
    }),
    [NO_BACKDROP]: { backgroundColor: p.background.paper },
  };
}

/** Franja de cristal del encabezado, separada del cuerpo por una línea translúcida. */
export function glassHeader(theme: Theme): CSSObject {
  const p = palette(theme);
  return {
    position: 'relative',
    backgroundImage: `linear-gradient(180deg, ${theme.alpha(p.primary.main, 0.08)} 0%, ${theme.alpha(p.primary.main, 0)} 100%)`,
    borderBottom: `1px solid ${theme.alpha(p.primary.main, 0.16)}`,
    // Reflejo: línea de luz que se desvanece hacia los lados.
    '&::before': {
      content: '""',
      position: 'absolute',
      insetInline: '12%',
      top: 0,
      height: '1px',
      backgroundImage: `linear-gradient(90deg, transparent, ${theme.alpha(p.background.paper, 0.95)}, transparent)`,
      pointerEvents: 'none',
    },
    ...theme.applyStyles('dark', {
      borderBottom: `1px solid ${theme.alpha(p.primary.light, 0.16)}`,
      '&::before': { backgroundImage: `linear-gradient(90deg, transparent, ${theme.alpha(p.primary.light, 0.45)}, transparent)` },
    }),
  };
}

/** Burbuja: cristal tintado (persona) o neutro (asistente). Sin desenfoque propio. */
export function glassBubble(theme: Theme, tone: 'primary' | 'neutral'): CSSObject {
  const p = palette(theme);
  if (tone === 'primary') {
    return {
      backgroundColor: theme.alpha(p.primary.main, 0.12),
      border: `1px solid ${theme.alpha(p.primary.main, 0.24)}`,
      boxShadow: innerHighlight(theme, 0.8),
      ...theme.applyStyles('dark', {
        backgroundColor: theme.alpha(p.primary.main, 0.24),
        border: `1px solid ${theme.alpha(p.primary.light, 0.3)}`,
        boxShadow: innerHighlightDark(theme),
      }),
    };
  }
  return {
    backgroundColor: theme.alpha(p.background.paper, 0.72),
    border: `1px solid ${theme.alpha(p.text.primary, 0.08)}`,
    boxShadow: `0 4px 16px -8px ${shadow(0.08)}, ${innerHighlight(theme)}`,
    ...theme.applyStyles('dark', {
      backgroundColor: theme.alpha(p.text.primary, 0.06),
      border: `1px solid ${theme.alpha(p.text.primary, 0.12)}`,
      boxShadow: innerHighlightDark(theme),
    }),
  };
}

/** Campo de escritura flotante; con foco, el borde y el halo se iluminan más. */
export function glassComposer(theme: Theme, invalid: boolean): CSSObject {
  const p = palette(theme);
  const accent = invalid ? p.error.main : p.primary.main;
  return {
    backgroundColor: theme.alpha(p.background.paper, 0.78),
    border: `1px solid ${theme.alpha(accent, invalid ? 0.8 : 0.24)}`,
    boxShadow: `0 12px 32px -14px ${theme.alpha(p.primary.dark, 0.35)}, ${innerHighlight(theme)}`,
    transition: theme.transitions.create(['border-color', 'box-shadow'], { duration: theme.transitions.duration.shorter }),
    '&:focus-within': {
      borderColor: theme.alpha(accent, 0.75),
      boxShadow: `0 12px 32px -12px ${theme.alpha(p.primary.dark, 0.4)}, 0 0 0 3px ${theme.alpha(accent, 0.18)}, 0 0 24px ${theme.alpha(accent, 0.22)}, ${innerHighlight(theme)}`,
    },
    ...theme.applyStyles('dark', {
      backgroundColor: theme.alpha(p.text.primary, 0.06),
      boxShadow: `0 12px 32px -14px ${shadow(0.55)}, ${innerHighlightDark(theme)}`,
      '&:focus-within': {
        borderColor: theme.alpha(invalid ? p.error.main : p.primary.light, 0.8),
        boxShadow: `0 0 0 3px ${theme.alpha(accent, 0.28)}, 0 0 28px ${theme.alpha(accent, 0.3)}, ${innerHighlightDark(theme)}`,
      },
    }),
  };
}

/** Botón de envío con el degradado corporativo de la paleta activa. */
export function brandGradient(theme: Theme) {
  const p = palette(theme);
  return `linear-gradient(135deg, ${p.primary.main} 0%, ${p.primary.dark} 100%)`;
}

/** Chip de sugerencia de cristal. */
export function glassChip(theme: Theme): CSSObject {
  const p = palette(theme);
  return {
    backgroundColor: theme.alpha(p.background.paper, 0.6),
    border: `1px solid ${theme.alpha(p.primary.main, 0.18)}`,
    boxShadow: innerHighlight(theme, 0.7),
    '&:hover': {
      borderColor: theme.alpha(p.primary.main, 0.5),
      backgroundColor: theme.alpha(p.primary.main, 0.08),
      boxShadow: `0 6px 18px -10px ${theme.alpha(p.primary.main, 0.6)}, ${innerHighlight(theme, 0.7)}`,
    },
    ...theme.applyStyles('dark', {
      backgroundColor: theme.alpha(p.text.primary, 0.05),
      border: `1px solid ${theme.alpha(p.primary.light, 0.2)}`,
      boxShadow: innerHighlightDark(theme),
      '&:hover': {
        borderColor: theme.alpha(p.primary.light, 0.5),
        backgroundColor: theme.alpha(p.primary.main, 0.16),
        boxShadow: `0 6px 18px -10px ${theme.alpha(p.primary.main, 0.8)}, ${innerHighlightDark(theme)}`,
      },
    }),
  };
}
