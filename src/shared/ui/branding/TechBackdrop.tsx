import Box from '@mui/material/Box';
import type { Theme } from '@mui/material/styles';
import { drift, twinkle, waveFlow } from '@shared/theme';

const WAVE_VIEWBOX_WIDTH = 1600;
const WAVE_VIEWBOX_HEIGHT = 200;
const WAVE_PERIOD = 400;

/** Onda periódica: al desplazarla -50% vuelve a coincidir consigo misma (bucle sin saltos). */
function buildWavePath(amplitude: number, baseline: number) {
  let path = `M0 ${baseline}`;
  for (let x = 0; x < WAVE_VIEWBOX_WIDTH; x += WAVE_PERIOD) {
    path += ` Q${x + WAVE_PERIOD / 4} ${baseline - amplitude} ${x + WAVE_PERIOD / 2} ${baseline} T${x + WAVE_PERIOD} ${baseline}`;
  }
  return path;
}

const WAVES = [
  { amplitude: 34, baseline: 100, durationS: 16, strokeWidth: 1.5 },
  { amplitude: 22, baseline: 112, durationS: 20, strokeWidth: 1 },
  { amplitude: 48, baseline: 92, durationS: 13, strokeWidth: 1 },
].map((wave) => ({ ...wave, d: buildWavePath(wave.amplitude, wave.baseline) }));

/** Posiciones fijas (en %) para que el render sea determinista. */
const PARTICLES = [
  { x: 12, y: 16, size: 3, delayS: 0, durationS: 14 },
  { x: 28, y: 34, size: 2, delayS: 3, durationS: 18 },
  { x: 46, y: 12, size: 2, delayS: 6, durationS: 16 },
  { x: 64, y: 26, size: 3, delayS: 2, durationS: 20 },
  { x: 82, y: 14, size: 2, delayS: 8, durationS: 15 },
  { x: 74, y: 44, size: 2, delayS: 5, durationS: 17 },
  { x: 18, y: 52, size: 2, delayS: 9, durationS: 19 },
  { x: 38, y: 58, size: 3, delayS: 1, durationS: 13 },
  { x: 88, y: 60, size: 2, delayS: 4, durationS: 16 },
  { x: 56, y: 70, size: 2, delayS: 7, durationS: 18 },
  { x: 8, y: 78, size: 2, delayS: 10, durationS: 14 },
  { x: 92, y: 82, size: 3, delayS: 6, durationS: 20 },
];

const WAVE_STROKE_KEYS = ['waveStroke1', 'waveStroke2', 'waveStroke3'] as const;

/** Trazo de cada onda: colores de la superficie de marca de la paleta activa. */
const waveStroke = (theme: Theme, index: number) =>
  (theme.vars ?? theme).palette.brandSurface[WAVE_STROKE_KEYS[index % WAVE_STROKE_KEYS.length] ?? 'waveStroke1'];

export interface TechBackdropProps {
  /** Versión ligera: sin ondas ni partículas. */
  simplified?: boolean;
  /** Franja que ocupan las ondas, en % del alto. Muévela si cruzan el texto. */
  waveArea?: { top: string; height: string };
  /** `subtle`: a media intensidad, para superficies de trabajo con texto encima (menú lateral). */
  intensity?: 'full' | 'subtle';
}

const DEFAULT_WAVE_AREA = { top: '36%', height: '18%' };

/**
 * Fondo tecnológico decorativo: retícula de puntos, iluminación con los colores de la paleta,
 * ondas digitales y partículas. Solo anima transform y opacity, en ciclos lentos.
 * Queda fuera del árbol de accesibilidad.
 */
export function TechBackdrop({ simplified = false, waveArea = DEFAULT_WAVE_AREA, intensity = 'full' }: TechBackdropProps) {
  return (
    <Box
      aria-hidden="true"
      sx={{
        position: 'absolute',
        inset: 0,
        zIndex: -1,
        pointerEvents: 'none',
        overflow: 'hidden',
        opacity: intensity === 'subtle' ? 0.5 : 1,
      }}
    >
      <Box
        sx={(theme) => ({
          position: 'absolute',
          inset: 0,
          backgroundImage: (theme.vars ?? theme).palette.brandSurface.dotGrid,
          backgroundSize: theme.alexia.decorative.dotGridSize,
          maskImage: theme.alexia.decorative.dotGridMask,
        })}
      />
      <Box
        sx={(theme) => ({
          position: 'absolute',
          width: '75%',
          aspectRatio: '1',
          top: '-22%',
          left: '-18%',
          background: (theme.vars ?? theme).palette.brandSurface.glowPrimary,
          animation: `${drift} 18s ease-in-out infinite`,
        })}
      />
      <Box
        sx={(theme) => ({
          position: 'absolute',
          width: '65%',
          aspectRatio: '1',
          bottom: '-18%',
          right: '-20%',
          background: (theme.vars ?? theme).palette.brandSurface.glowSecondary,
          animation: `${drift} 20s ease-in-out -6s infinite reverse`,
        })}
      />

      {!simplified &&
        WAVES.map((wave, index) => (
          <Box
            key={wave.d}
            component="svg"
            viewBox={`0 0 ${WAVE_VIEWBOX_WIDTH} ${WAVE_VIEWBOX_HEIGHT}`}
            preserveAspectRatio="none"
            sx={{
              position: 'absolute',
              left: 0,
              width: '200%',
              ...waveArea,
              animation: `${waveFlow} ${wave.durationS}s linear infinite`,
            }}
          >
            <Box
              component="path"
              d={wave.d}
              fill="none"
              strokeWidth={wave.strokeWidth}
              vectorEffect="non-scaling-stroke"
              sx={(theme) => ({ stroke: waveStroke(theme, index) })}
            />
          </Box>
        ))}

      {!simplified &&
        PARTICLES.map((particle) => (
          <Box
            key={`${particle.x}-${particle.y}`}
            sx={(theme) => ({
              position: 'absolute',
              left: `${particle.x}%`,
              top: `${particle.y}%`,
              width: particle.size,
              height: particle.size,
              borderRadius: '50%',
              bgcolor: (theme.vars ?? theme).palette.brandSurface.particle,
              opacity: 0.15,
              animation: `${twinkle} ${particle.durationS}s ease-in-out ${particle.delayS}s infinite`,
            })}
          />
        ))}
    </Box>
  );
}
