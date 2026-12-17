import { keyframes } from '@mui/material/styles';

/**
 * Animaciones compartidas. Solo animan transform y opacity para no forzar
 * recálculos de layout. El Theme las anula con prefers-reduced-motion.
 */
export const fadeInUp = keyframes`
  from { opacity: 0; transform: translate3d(0, var(--alexia-enter-offset, 12px), 0); }
  to { opacity: 1; transform: none; }
`;

export const slideInX = keyframes`
  from {
    opacity: 0;
    transform: translate3d(calc(var(--alexia-slide-dir, 1) * var(--alexia-slide-offset, 24px)), 0, 0);
  }
  to { opacity: 1; transform: none; }
`;

export const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

export const helperTextIn = keyframes`
  from { opacity: 0; transform: translate3d(0, -4px, 0); }
  to { opacity: 1; transform: none; }
`;

export const popIn = keyframes`
  0% { opacity: 0; transform: scale(0.6); }
  60% { opacity: 1; transform: scale(1.06); }
  100% { opacity: 1; transform: scale(1); }
`;

export const drawStroke = keyframes`
  to { stroke-dashoffset: 0; }
`;

export const waveFlow = keyframes`
  from { transform: translate3d(0, 0, 0); }
  to { transform: translate3d(-50%, 0, 0); }
`;

export const drift = keyframes`
  0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
  50% { transform: translate3d(-6%, 4%, 0) scale(1.08); }
`;

export const twinkle = keyframes`
  0%, 100% { opacity: 0.15; }
  50% { opacity: 0.75; }
`;

/** Destello que recorre una línea de lado a lado (el contenedor recorta lo que sale). */
export const sweepX = keyframes`
  from { transform: translate3d(-100%, 0, 0); }
  to { transform: translate3d(400%, 0, 0); }
`;

export const REDUCED_MOTION_QUERY = '@media (prefers-reduced-motion: reduce)';
