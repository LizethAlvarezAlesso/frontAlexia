import type { SxProps, Theme } from '@mui/material/styles';
import { getPinVariable } from '../hooks/usePinnedOffsets';
import type { ColumnPin } from '../hooks/useTableColumns';
import type { ColumnDef, DataTableDensity } from '../types/dataTable.types';

/** La variante de objeto de `sx`: se puede combinar con spread. */
type Styles = Exclude<SxProps<Theme>, readonly unknown[] | ((theme: Theme) => unknown)>;

/** Espaciado de celda en unidades del tema. */
export const CELL_PADDING: Record<DataTableDensity, Styles> = {
  compact: { py: 0.5, px: 1.5 },
  normal: { py: 1, px: 2 },
  comfortable: { py: 1.5, px: 2 },
};

/**
 * Alto mínimo de las filas de datos (px). En una tabla, `height` de la fila actúa como mínimo:
 * el contenido más alto la estira, pero nunca queda por debajo.
 */
export const ROW_HEIGHT: Record<DataTableDensity, number> = { compact: 44, normal: 52, comfortable: 64 };

/** Alto mínimo de la fila de títulos (px). */
export const HEADER_ROW_HEIGHT: Record<DataTableDensity, number> = { compact: 40, normal: 44, comfortable: 48 };

/** Fondo opaco del encabezado, también en sus celdas fijas; el tono lo pone `getHeaderStyles`. */
export const HEADER_BACKGROUND = 'background.paper';

export function getColumnDisplay<T>({ hideBelow }: ColumnDef<T>): Styles {
  return hideBelow ? { display: { xs: 'none', [hideBelow]: 'table-cell' } } : {};
}

const DEFAULT_TRUNCATED_WIDTH = 240;

/** Dimensiones y visibilidad por pantalla, iguales en encabezado, celdas y skeleton. */
export function getColumnLayout<T>(column: ColumnDef<T>): Styles {
  const { width, minWidth, maxWidth, truncate } = column;
  return {
    ...getColumnDisplay(column),
    width,
    minWidth,
    // Sin un tope, una celda de tabla crece con su contenido y el texto nunca se corta.
    maxWidth: maxWidth ?? (truncate ? (typeof width === 'number' ? width : DEFAULT_TRUNCATED_WIDTH) : undefined),
  };
}

/** Tono de la fila (hover o selección) que heredan las celdas fijas, que necesitan fondo opaco. */
const ROW_TINT = '--data-table-row-tint';

export function getPinnedStyles(pin: ColumnPin | undefined, backgroundColor = 'background.paper'): Styles {
  if (!pin) return {};
  return {
    position: 'sticky',
    [pin.side]: `var(${getPinVariable(pin.side, pin.index)}, 0px)`,
    zIndex: 1,
    backgroundColor,
    backgroundImage: `linear-gradient(var(${ROW_TINT}, transparent), var(${ROW_TINT}, transparent))`,
    // Sin líneas verticales: la sombra del borde aparece solo cuando hay contenido detrás
    // (`getScrollShadowStyles`).
    '@media (prefers-reduced-motion: no-preference)': { transition: 'box-shadow 150ms' },
  };
}

/**
 * Tonos de la fila derivados del primario de la paleta activa, publicados como variable para las
 * celdas fijas. Solo cambian el fondo: la fila nunca cambia de tamaño al pasar el puntero.
 */
export function getRowTint(theme: Theme, selected: boolean): Styles {
  const { primary, action } = (theme.vars ?? theme).palette;
  if (!selected) {
    const hover = theme.alpha(primary.main, action.hoverOpacity);
    return { '&.MuiTableRow-hover:hover': { [ROW_TINT]: hover, backgroundColor: hover } };
  }
  return {
    [ROW_TINT]: theme.alpha(primary.main, action.selectedOpacity),
    '&:hover': { [ROW_TINT]: theme.alpha(primary.main, `${action.selectedOpacity} + ${action.hoverOpacity}`) },
  };
}

/** Tokens de Alexia si el tema los trae (en pruebas aisladas puede no haberlos). */
const alexiaTokens = (theme: Theme) => (theme as Partial<Theme>).alexia;

/** Contenedor: superficie del tema, borde de bajo contraste, radio mediano y sombra suave. */
export const getContainerStyles = (theme: Theme): Styles => ({
  overflow: 'hidden',
  minWidth: 0,
  maxWidth: '100%',
  borderRadius: 1.5,
  border: 1,
  borderColor: 'divider',
  bgcolor: 'background.paper',
  boxShadow: alexiaTokens(theme)?.elevation.sm ?? 'none',
});

/** Botón de herramienta de la toolbar: cuadrado, delineado y compacto, con foco visible. */
export const getToolButtonStyles = (theme: Theme, active = false): Styles => {
  const { primary } = (theme.vars ?? theme).palette;
  return {
    width: 40,
    height: 40,
    borderRadius: 1.25,
    border: 1,
    borderColor: active ? theme.alpha(primary.main, 0.4) : 'divider',
    bgcolor: active ? theme.alpha(primary.main, 0.08) : 'background.paper',
    color: active ? 'primary.main' : 'text.secondary',
    '&:hover': { bgcolor: theme.alpha(primary.main, 0.08), color: 'primary.main' },
    '&.Mui-disabled': { bgcolor: 'background.paper', borderColor: 'divider' },
    '&.Mui-focusVisible': { outline: 2, outlineColor: 'primary.main', outlineOffset: 2 },
  };
};

/** Botón principal de la toolbar (agregar): tono suave del primario. */
export const getAddButtonStyles = (theme: Theme): Styles => {
  const { primary } = (theme.vars ?? theme).palette;
  return {
    width: 48,
    height: 48,
    borderRadius: 1.5,
    color: 'primary.main',
    bgcolor: theme.alpha(primary.main, 0.1),
    '&:hover': { bgcolor: theme.alpha(primary.main, 0.18) },
    '&.Mui-focusVisible': { outline: 2, outlineColor: 'primary.main', outlineOffset: 2 },
  };
};

/** Clase de las celdas fijas a la derecha que colindan con el contenido desplazable. */
export const PIN_EDGE_RIGHT_CLASS = 'DataTable-pinEdgeRight';
export const PIN_EDGE_LEFT_CLASS = 'DataTable-pinEdgeLeft';

export const getPinEdgeClass = (pin: ColumnPin | undefined): string | undefined =>
  pin?.isEdge ? (pin.side === 'right' ? PIN_EDGE_RIGHT_CLASS : PIN_EDGE_LEFT_CLASS) : undefined;

/**
 * Encabezado: superficie opaca con un velo uniforme del primario (no es un degradado decorativo:
 * es el mismo color en ambos extremos). Las celdas fijas lo heredan por la variable de tono.
 */
export function getHeaderStyles(theme: Theme): Styles {
  const tint = theme.alpha((theme.vars ?? theme).palette.primary.main, 0.07);
  return {
    bgcolor: HEADER_BACKGROUND,
    backgroundImage: `linear-gradient(${tint}, ${tint})`,
    [ROW_TINT]: tint,
    '& .MuiTableCell-head': { borderBottom: 0 },
  };
}

/**
 * Sombra lateral discreta en las columnas fijas, solo cuando hay contenido oculto detrás de ellas.
 * El contenedor publica `data-overflow-left` / `data-overflow-right` (`useScrollShadows`).
 */
export function getScrollShadowStyles(theme: Theme): Styles {
  const shadow = theme.alpha((theme.vars ?? theme).palette.text.primary, 0.14);
  return {
    [`&[data-overflow-right='true'] .${PIN_EDGE_RIGHT_CLASS}`]: { boxShadow: `-8px 0 8px -8px ${shadow}` },
    [`&[data-overflow-left='true'] .${PIN_EDGE_LEFT_CLASS}`]: { boxShadow: `8px 0 8px -8px ${shadow}` },
  };
}
