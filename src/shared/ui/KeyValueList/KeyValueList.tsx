import { Fragment, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

export interface KeyValueItem {
  label: string;
  /** Texto, fecha, chip o enlace. Vacío (`null`, `undefined`, `''`) muestra `emptyText`. */
  value: ReactNode;
  /** En `layout="grid"`: ocupa toda la fila (p. ej. una descripción larga). */
  fullWidth?: boolean;
}

export interface KeyValueListProps {
  items: readonly KeyValueItem[];
  /**
   * `rows`: etiqueta y valor en dos columnas alineadas, una propiedad por fila.
   * `grid`: cada propiedad es un bloque (etiqueta arriba, valor abajo) en una cuadrícula responsiva.
   */
  layout?: 'rows' | 'grid';
  /** En `rows`: línea sutil entre propiedades. */
  dividers?: boolean;
  emptyText?: string;
}

const isEmpty = (value: ReactNode) => value === null || value === undefined || value === '';

const Label = ({ children, sx }: { children: string; sx?: object }) => (
  <Typography component="dt" variant="body2" sx={{ color: 'text.secondary', ...sx }}>
    {children}
  </Typography>
);

function Value({ value, emptyText, sx }: { value: ReactNode; emptyText: string; sx?: object }) {
  const empty = isEmpty(value);
  return (
    <Typography
      component="dd"
      variant="body1"
      sx={{ m: 0, overflowWrap: 'anywhere', color: empty ? 'text.secondary' : 'text.primary', ...sx }}
    >
      {empty ? emptyText : value}
    </Typography>
  );
}

/** Pares etiqueta–valor como lista de definiciones (`dl`). Usa la tipografía del sistema. */
export function KeyValueList({ items, layout = 'rows', dividers = true, emptyText = 'Sin información' }: KeyValueListProps) {
  if (layout === 'grid') {
    return (
      <Box
        component="dl"
        sx={{
          m: 0,
          display: 'grid',
          gap: { xs: 2, sm: 2.5 },
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(4, minmax(0, 1fr))' },
        }}
      >
        {items.map((item) => (
          <Box key={item.label} sx={{ minWidth: 0, gridColumn: item.fullWidth ? '1 / -1' : undefined }}>
            <Label sx={{ mb: 0.5 }}>{item.label}</Label>
            <Value value={item.value} emptyText={emptyText} />
          </Box>
        ))}
      </Box>
    );
  }

  return (
    <Box
      component="dl"
      sx={{
        m: 0,
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', sm: 'minmax(120px, max-content) minmax(0, 1fr)' },
        columnGap: 3,
      }}
    >
      {items.map((item, index) => {
        // El color va después del ancho: la abreviatura `border-top` lo reiniciaría.
        const line = dividers && index > 0 ? { borderTopWidth: 1, borderTopStyle: 'solid', borderTopColor: 'divider' } : {};
        return (
          <Fragment key={item.label}>
            <Label sx={{ py: 1.25, pb: { xs: 0, sm: 1.25 }, ...line }}>{item.label}</Label>
            <Value
              value={item.value}
              emptyText={emptyText}
              sx={{ py: 1.25, pt: { xs: 0.25, sm: 1.25 }, typography: 'body2', ...line, borderTopWidth: { xs: 0, sm: line.borderTopWidth ?? 0 } }}
            />
          </Fragment>
        );
      })}
    </Box>
  );
}
