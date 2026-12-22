import Box from '@mui/material/Box';
import { REDUCED_MOTION_QUERY, waveFlow } from '@shared/theme';

/** Onda periódica (como las del login): desplazada -50% coincide consigo misma. */
function wave(amplitude: number, baseline: number) {
  let path = `M0 ${String(baseline)}`;
  for (let x = 0; x < 1600; x += 400) {
    path += ` Q${String(x + 100)} ${String(baseline - amplitude)} ${String(x + 200)} ${String(baseline)} T${String(x + 400)} ${String(baseline)}`;
  }
  return path;
}
const WAVES = [
  { d: wave(26, 100), seconds: 26, width: 1.4, stroke: 'waveStroke1' },
  { d: wave(18, 112), seconds: 34, width: 1, stroke: 'waveStroke2' },
  { d: wave(36, 94), seconds: 22, width: 1, stroke: 'waveStroke3' },
] as const;

interface AssistantAmbientBackgroundProps {
  /** Las ondas solo se desplazan mientras llega una respuesta; el resto del tiempo están quietas. */
  energized: boolean;
}

/**
 * Luz ambiental en las esquinas y ondas del login al pie del panel. Decorativo: no recibe eventos,
 * no ocupa espacio en el layout y deja limpia la zona central de lectura.
 */
export function AssistantAmbientBackground({ energized }: AssistantAmbientBackgroundProps) {
  return (
    <Box
      aria-hidden
      sx={(theme) => {
        const p = (theme.vars ?? theme).palette;
        return {
          position: 'absolute',
          inset: 0,
          zIndex: 0,
          pointerEvents: 'none',
          overflow: 'hidden',
          backgroundImage: [
            `radial-gradient(60% 38% at 100% 0%, ${theme.alpha(p.primary.main, 0.16)} 0%, transparent 70%)`,
            `radial-gradient(55% 32% at 0% 100%, ${theme.alpha(p.primary.light, 0.14)} 0%, transparent 70%)`,
          ].join(', '),
          ...theme.applyStyles('dark', {
            backgroundImage: [
              `radial-gradient(60% 38% at 100% 0%, ${theme.alpha(p.primary.main, 0.3)} 0%, transparent 70%)`,
              `radial-gradient(55% 32% at 0% 100%, ${theme.alpha(p.primary.light, 0.16)} 0%, transparent 70%)`,
            ].join(', '),
          }),
          '& .ambient-waves': {
            position: 'absolute',
            left: 0,
            bottom: 0,
            width: '200%',
            height: 140,
            opacity: 0.5,
            // Se desvanecen hacia arriba para no competir con los mensajes.
            maskImage: 'linear-gradient(to top, #000 10%, transparent 95%)',
            WebkitMaskImage: 'linear-gradient(to top, #000 10%, transparent 95%)',
          },
          '& .ambient-wave': {
            animation: `${waveFlow} 30s linear infinite`,
            animationPlayState: energized ? 'running' : 'paused',
          },
          '& .stroke-waveStroke1': { stroke: p.brandSurface.waveStroke1 },
          '& .stroke-waveStroke2': { stroke: p.brandSurface.waveStroke2 },
          '& .stroke-waveStroke3': { stroke: p.brandSurface.waveStroke3 },
          [REDUCED_MOTION_QUERY]: { '& .ambient-wave': { animation: 'none' } },
        };
      }}
    >
      <svg className="ambient-waves" viewBox="0 0 1600 200" preserveAspectRatio="none" role="presentation">
        {WAVES.map((item, index) => (
          <path
            key={index}
            className={`ambient-wave stroke-${item.stroke}`}
            d={item.d}
            fill="none"
            strokeWidth={item.width}
            vectorEffect="non-scaling-stroke"
            style={{ animationDuration: `${String(item.seconds)}s` }}
          />
        ))}
      </svg>
    </Box>
  );
}
