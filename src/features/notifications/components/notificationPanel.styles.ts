import type { CSSObject, Theme } from '@mui/material/styles';
import type { NotificationTone } from '../notification-visuals';

/**
 * Estilos del panel de notificaciones (cristal + tarjetas). Todo sale del Theme activo, así que
 * cambia solo con el modo y la paleta corporativa. Las paletas llegan como variables CSS: por eso
 * se usa `theme.alpha()` sobre `theme.vars.palette`. Misma técnica que el panel de Alexia AI.
 */
const palette = (theme: Theme) => (theme.vars ?? theme).palette;

/** Sombra neutra (no es color de marca): las variables CSS de `common` no tienen canal RGB. */
const shadow = (opacity: number) => `rgba(0, 0, 0, ${String(opacity)})`;

const NO_BACKDROP = '@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)))';
const REDUCED_MOTION = '@media (prefers-reduced-motion: reduce)';

export const PANEL_WIDTH = 420;
/** Separación entre la campana y el panel; deja sitio a la flecha. */
export const PANEL_GAP_PX = 12;
const ARROW_SIZE_PX = 12;

/**
 * Contenedor de cristal: fondo translúcido con desenfoque, borde suave y sombra teñida del
 * primario. Sin `backdrop-filter` el fondo es sólido para no perder legibilidad.
 */
export function glassPanel(theme: Theme, arrowOffsetPx: number): CSSObject {
  const p = palette(theme);
  const surface = {
    backgroundColor: theme.alpha(p.background.paper, 0.8),
    backdropFilter: 'blur(20px) saturate(150%)',
    WebkitBackdropFilter: 'blur(20px) saturate(150%)',
  };
  return {
    ...surface,
    overflow: 'visible',
    display: 'flex',
    flexDirection: 'column',
    width: PANEL_WIDTH,
    maxWidth: 'calc(100vw - 32px)',
    maxHeight: 'min(520px, calc(100dvh - 96px))',
    marginTop: `${String(PANEL_GAP_PX)}px`,
    backgroundImage: 'none',
    borderRadius: '18px',
    border: `1px solid ${theme.alpha(p.primary.main, 0.18)}`,
    boxShadow: `0 24px 56px -18px ${theme.alpha(p.primary.main, 0.35)}, 0 8px 24px -12px ${shadow(0.12)}, inset 0 1px 0 ${theme.alpha(p.background.paper, 0.9)}`,
    // Flecha hacia la campana: mismo cristal que el panel, girada 45°.
    '&::before': {
      ...surface,
      content: '""',
      position: 'absolute',
      top: -ARROW_SIZE_PX / 2 - 1,
      right: arrowOffsetPx - ARROW_SIZE_PX / 2,
      width: ARROW_SIZE_PX,
      height: ARROW_SIZE_PX,
      transform: 'rotate(45deg)',
      borderTop: `1px solid ${theme.alpha(p.primary.main, 0.18)}`,
      borderLeft: `1px solid ${theme.alpha(p.primary.main, 0.18)}`,
      borderTopLeftRadius: '3px',
      [theme.breakpoints.down('sm')]: { display: 'none' },
    },
    ...theme.applyStyles('dark', {
      backgroundColor: theme.alpha(p.background.paper, 0.72),
      border: `1px solid ${theme.alpha(p.primary.light, 0.22)}`,
      boxShadow: `0 24px 56px -16px ${shadow(0.6)}, 0 0 40px -8px ${theme.alpha(p.primary.main, 0.35)}, inset 0 1px 0 ${theme.alpha(p.text.primary, 0.1)}`,
      '&::before': {
        backgroundColor: theme.alpha(p.background.paper, 0.72),
        borderTop: `1px solid ${theme.alpha(p.primary.light, 0.22)}`,
        borderLeft: `1px solid ${theme.alpha(p.primary.light, 0.22)}`,
      },
    }),
    [NO_BACKDROP]: { backgroundColor: p.background.paper, '&::before': { backgroundColor: p.background.paper } },
  };
}

/** Separador translúcido entre las franjas fijas (encabezado, pestañas, avisos) y el listado. */
export function glassDivider(theme: Theme): string {
  const p = palette(theme);
  return `1px solid ${theme.alpha(p.text.primary, 0.08)}`;
}

/** Tarjeta de una notificación: tintada del primario si está sin leer, neutra si ya se leyó. */
export function notificationCard(theme: Theme, unread: boolean): CSSObject {
  const p = palette(theme);
  return {
    position: 'relative',
    borderRadius: '12px',
    padding: theme.spacing(1.5, 1.75),
    border: `1px solid ${unread ? theme.alpha(p.primary.main, 0.32) : theme.alpha(p.text.primary, 0.08)}`,
    backgroundColor: unread ? theme.alpha(p.primary.main, 0.08) : theme.alpha(p.background.paper, 0.55),
    transition: theme.transitions.create(['background-color', 'border-color', 'box-shadow'], {
      duration: theme.transitions.duration.shorter,
    }),
    '&:hover': {
      borderColor: theme.alpha(p.primary.main, unread ? 0.5 : 0.24),
      boxShadow: `0 6px 18px -12px ${theme.alpha(p.primary.main, 0.6)}`,
    },
    ...theme.applyStyles('dark', {
      border: `1px solid ${unread ? theme.alpha(p.primary.light, 0.36) : theme.alpha(p.text.primary, 0.1)}`,
      backgroundColor: unread ? theme.alpha(p.primary.main, 0.18) : theme.alpha(p.text.primary, 0.04),
    }),
    [REDUCED_MOTION]: { transition: 'none' },
  };
}

/** Recuadro del ícono, teñido con el tono de la severidad. */
export function iconTile(theme: Theme, tone: NotificationTone): CSSObject {
  const p = palette(theme);
  const color = p[tone];
  return {
    display: 'grid',
    placeItems: 'center',
    flexShrink: 0,
    width: 40,
    height: 40,
    borderRadius: '10px',
    color: tone === 'primary' ? color.main : p.statusText[tone],
    backgroundColor: theme.alpha(color.main, 0.12),
    border: `1px solid ${theme.alpha(color.main, 0.2)}`,
    ...theme.applyStyles('dark', {
      color: tone === 'primary' ? color.light : color.main,
      backgroundColor: theme.alpha(color.main, 0.2),
    }),
  };
}
