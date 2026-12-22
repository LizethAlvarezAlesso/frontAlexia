import Box from '@mui/material/Box';
import type { SxProps, Theme } from '@mui/material/styles';
import isotypeUrl from './assets/isotype.svg';
import logoNegativeUrl from './assets/logo-negative.svg';
import logoPositiveUrl from './assets/logo-positive.svg';

/** Proporción del logotipo completo (viewBox 414 × 139). */
const LOGO_ASPECT = 414 / 139;
/** Área de protección: la altura de la "l" (96 de 414 unidades de ancho) por cada lado. */
const CLEAR_SPACE_RATIO = 96 / 414;
/** Tamaño mínimo digital del logotipo completo, según el manual de marca. */
export const ALEXIA_LOGO_MIN_WIDTH = 120;

const ISOTYPE_SIZES = { sm: 28, md: 36, lg: 44 } as const;
const LOGO_WIDTHS = { sm: ALEXIA_LOGO_MIN_WIDTH, md: 160, lg: 200 } as const;

export type AlexiaLogoSize = keyof typeof ISOTYPE_SIZES | number;

/** Alto que ocupa el logotipo completo con su área de protección, para reservar el espacio. */
export function alexiaLogoFootprintHeight(width: number = ALEXIA_LOGO_MIN_WIDTH): number {
  const safeWidth = Math.max(ALEXIA_LOGO_MIN_WIDTH, width);
  return Math.round(safeWidth / LOGO_ASPECT) + 2 * Math.round(safeWidth * CLEAR_SPACE_RATIO);
}

export interface AlexiaLogoProps {
  /** Fondo sobre el que se muestra: versión positiva (claro) o negativa (oscuro). */
  tone?: 'onLight' | 'onDark';
  /**
   * Logotipo completo: ancho en px (nunca menos de 120). Isotipo: lado en px.
   * Con los tamaños con nombre, cada variante usa su propia escala.
   */
  size?: AlexiaLogoSize;
  /** Logotipo completo. Sin él se muestra el isotipo, para espacios donde el completo no cabe. */
  showWordmark?: boolean;
  /**
   * Reserva el área de protección alrededor del logotipo completo. Desactívalo solo si el
   * contenedor ya garantiza ese espacio libre (no se aplica dos veces).
   */
  withClearSpace?: boolean;
  sx?: SxProps<Theme>;
}

/**
 * Logotipo oficial de Alexia. Los colores son los de marca en cualquier paleta y modo: es una
 * imagen sin filtros, sombras ni recoloreo.
 */
export function AlexiaLogo({ tone = 'onLight', size = 'md', showWordmark = true, withClearSpace = true, sx }: AlexiaLogoProps) {
  const sxList = Array.isArray(sx) ? sx : [sx];

  if (!showWordmark) {
    const side = typeof size === 'number' ? size : ISOTYPE_SIZES[size];
    return (
      <Box
        component="img"
        src={isotypeUrl}
        alt="Alexia"
        width={side}
        height={side}
        draggable={false}
        sx={[{ display: 'block', flexShrink: 0 }, ...sxList]}
      />
    );
  }

  const width = Math.max(ALEXIA_LOGO_MIN_WIDTH, typeof size === 'number' ? size : LOGO_WIDTHS[size]);
  const height = Math.round(width / LOGO_ASPECT);
  const clearSpace = Math.round(width * CLEAR_SPACE_RATIO);

  return (
    <Box
      sx={[
        { display: 'inline-flex', flexShrink: 0, p: withClearSpace ? `${clearSpace}px` : 0 },
        ...sxList,
      ]}
    >
      <Box
        component="img"
        src={tone === 'onDark' ? logoNegativeUrl : logoPositiveUrl}
        alt="Alexia"
        width={width}
        height={height}
        draggable={false}
        sx={{ display: 'block', maxWidth: 'none' }}
      />
    </Box>
  );
}
