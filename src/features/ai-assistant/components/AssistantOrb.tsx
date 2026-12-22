import { useId } from 'react';
import Box from '@mui/material/Box';
import { keyframes } from '@mui/material/styles';
import { REDUCED_MOTION_QUERY, waveFlow } from '@shared/theme';
import type { AssistantStatus } from '../types';

const orbit = keyframes`
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
`;
/** Procesando: la esfera late y el halo crece. Solo transform y opacity. */
const pulse = keyframes`
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
`;
const haloPulse = keyframes`
  0%, 100% { opacity: 0.55; transform: scale(1); }
  50% { opacity: 0.9; transform: scale(1.12); }
`;
const shimmer = keyframes`
  0%, 100% { opacity: 0.65; }
  50% { opacity: 1; }
`;

/** Onda periódica: al desplazarla -50% coincide consigo misma (bucle sin saltos). */
function wave(amplitude: number, baseline: number) {
  let path = `M0 ${String(baseline)}`;
  for (let x = 0; x < 400; x += 100) {
    path += ` Q${String(x + 25)} ${String(baseline - amplitude)} ${String(x + 50)} ${String(baseline)} T${String(x + 100)} ${String(baseline)}`;
  }
  return path;
}
const WAVES = [
  { d: wave(8, 56), seconds: 8, width: 1.5, opacity: 0.85 },
  { d: wave(5, 64), seconds: 11, width: 1, opacity: 0.55 },
  { d: wave(11, 50), seconds: 6.5, width: 0.9, opacity: 0.4 },
];

interface AssistantOrbProps {
  status: AssistantStatus;
  size?: number;
  /** `false` con el panel cerrado o en avatares antiguos: sin ninguna animación. */
  active?: boolean;
  /** Sin halo ni anillo (avatares pequeños junto a los mensajes). */
  compact?: boolean;
}

/**
 * Esfera de Alexia AI: cristal tridimensional con las ondas del login dentro y un halo de la
 * paleta activa. Su movimiento refleja el estado real (no simula avances) y se detiene con
 * reduced-motion, con el panel cerrado o ante un error.
 */
export function AssistantOrb({ status, size = 96, active = true, compact = false }: AssistantOrbProps) {
  const ids = useId();
  const [body, spec, rim, clip, shade] = ['body', 'spec', 'rim', 'clip', 'shade'].map((name) => `${ids}-${name}`);
  const error = status === 'error';
  const processing = status === 'processing' || status === 'connecting';
  const streaming = status === 'streaming';
  const running = active && !error;
  const waveFactor = streaming ? 0.45 : processing ? 0.7 : 1.4;

  return (
    <Box
      aria-hidden
      sx={(theme) => {
        const p = (theme.vars ?? theme).palette;
        const tone = error ? p.error : p.primary;
        return {
          width: size,
          height: size,
          flexShrink: 0,
          position: 'relative',
          '& *': { animationPlayState: running ? 'running' : 'paused' },
          '& .stop-light': { stopColor: tone.light },
          '& .stop-main': { stopColor: tone.main },
          '& .stop-dark': { stopColor: tone.dark },
          '& .stop-white': { stopColor: p.common.white },
          '& .orb-halo': {
            position: 'absolute',
            inset: '-22%',
            borderRadius: '50%',
            backgroundImage: `radial-gradient(circle, ${theme.alpha(tone.main, 0.42)} 0%, ${theme.alpha(tone.main, 0.12)} 42%, transparent 68%)`,
            opacity: error ? 0.25 : processing ? 0.75 : streaming ? 0.85 : 0.55,
            transition: theme.transitions.create(['opacity', 'transform'], { duration: theme.transitions.duration.complex }),
            animation: processing && !error ? `${haloPulse} 1.8s ease-in-out infinite` : 'none',
          },
          '& .orb-body': {
            transformOrigin: '50% 50%',
            transformBox: 'fill-box',
            animation: processing && !error ? `${pulse} 1.8s ease-in-out infinite` : 'none',
          },
          '& .orb-spec': { animation: streaming ? `${shimmer} 1.4s ease-in-out infinite` : 'none' },
          '& .orb-ring': {
            color: tone.main,
            transformOrigin: '50% 50%',
            transformBox: 'view-box',
            opacity: processing ? 1 : 0,
            transition: theme.transitions.create('opacity', { duration: theme.transitions.duration.standard }),
            animation: processing ? `${orbit} 5s linear infinite` : 'none',
          },
          '& .orb-wave': { stroke: p.common.white, animation: `${waveFlow} 8s linear infinite` },
          [REDUCED_MOTION_QUERY]: { '& *': { animation: 'none !important' } },
        };
      }}
    >
      {!compact && <span className="orb-halo" />}
      <svg viewBox="0 0 100 100" width={size} height={size} role="presentation" style={{ position: 'relative', overflow: 'visible' }}>
        <defs>
          <radialGradient id={body} cx="34%" cy="28%" r="78%">
            <stop offset="0%" className="stop-light" stopOpacity="0.95" />
            <stop offset="45%" className="stop-main" stopOpacity="0.88" />
            <stop offset="100%" className="stop-dark" stopOpacity="0.96" />
          </radialGradient>
          <radialGradient id={shade} cx="50%" cy="88%" r="60%">
            <stop offset="0%" className="stop-dark" stopOpacity="0.55" />
            <stop offset="100%" className="stop-dark" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={spec} cx="36%" cy="26%" r="32%">
            <stop offset="0%" className="stop-white" stopOpacity="0.85" />
            <stop offset="100%" className="stop-white" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={rim} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" className="stop-white" stopOpacity="0.7" />
            <stop offset="55%" className="stop-white" stopOpacity="0.08" />
            <stop offset="100%" className="stop-light" stopOpacity="0.55" />
          </linearGradient>
          <clipPath id={clip}>
            <circle cx="50" cy="50" r="36" />
          </clipPath>
        </defs>
        {!compact && (
          <g className="orb-ring">
            <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeOpacity="0.35" strokeWidth="0.8" strokeDasharray="3 9" />
            <circle cx="50" cy="4" r="2" fill="currentColor" />
          </g>
        )}
        <g className="orb-body">
          <circle cx="50" cy="50" r="36" fill={`url(#${body})`} />
          <g clipPath={`url(#${clip})`}>
            {WAVES.map((item, index) => (
              <path
                key={index}
                className="orb-wave"
                d={item.d}
                fill="none"
                strokeOpacity={error ? item.opacity * 0.5 : item.opacity}
                strokeWidth={item.width}
                strokeLinecap="round"
                style={{ animationDuration: `${String(item.seconds * waveFactor)}s` }}
              />
            ))}
            <circle cx="50" cy="50" r="36" fill={`url(#${shade})`} />
          </g>
          <ellipse className="orb-spec" cx="38" cy="30" rx="17" ry="11" fill={`url(#${spec})`} transform="rotate(-24 38 30)" />
          <circle cx="50" cy="50" r="35.5" fill="none" stroke={`url(#${rim})`} strokeWidth="1.2" />
        </g>
      </svg>
    </Box>
  );
}
