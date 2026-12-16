import type { SxProps, Theme } from '@mui/material/styles';
import { getPinVariable } from '../hooks/usePinnedOffsets';
import type { ColumnPin } from '../hooks/useTableColumns';
import type { ColumnDef, DataTableDensity } from '../types/dataTable.types';

/** La variante de objeto de `sx`: se puede combinar con spread. */
type Styles = Exclude<SxProps<Theme>, readonly unknown[] | ((theme: Theme) => unknown)>;

/** Espaciado de celda en unidades del tema. `normal` equivale a `size="small"` de MUI. */
export const CELL_PADDING: Record<DataTableDensity, Styles> = {
  compact: { py: 0.25, px: 1.5 },
  normal: { py: 0.75, px: 2 },
  comfortable: { py: 2, px: 2 },
};

/** Fondo opaco del encabezado, también en sus celdas fijas. */
export const HEADER_BACKGROUND = 'background.default';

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
    ...(pin.isEdge && {
      [pin.side === 'left' ? 'borderRight' : 'borderLeft']: 1,
      borderRightColor: 'divider',
      borderLeftColor: 'divider',
    }),
  };
}

/** Mismos tonos que `TableRow` de MUI, publicados como variable para las celdas fijas. */
export function getRowTint(theme: Theme, selected: boolean): Styles {
  const { primary, action } = (theme.vars ?? theme).palette;
  if (!selected) return { '&:hover': { [ROW_TINT]: action.hover } };
  return {
    [ROW_TINT]: theme.alpha(primary.main, action.selectedOpacity),
    '&:hover': { [ROW_TINT]: theme.alpha(primary.main, `${action.selectedOpacity} + ${action.hoverOpacity}`) },
  };
}
