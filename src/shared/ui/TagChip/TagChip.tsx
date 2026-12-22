import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';

export interface TagChipProps {
  label: string;
}

/**
 * Etiqueta de categoría (rol, tipo, área). Rellena, de esquinas cortas y sin icono, para no
 * confundirse con un estado (`StatusChip`, delineado y con icono).
 */
export function TagChip({ label }: TagChipProps) {
  return (
    <Chip
      size="small"
      label={label}
      sx={(theme) => ({
        borderRadius: `${theme.alexia.radius.sm / 2}px`,
        fontWeight: 500,
        color: 'text.primary',
        bgcolor: theme.alpha((theme.vars ?? theme).palette.primary.main, 0.08),
      })}
    />
  );
}

export interface TagListProps {
  items: readonly string[];
  /** Etiquetas visibles; el resto se resume en «+N» con su lista en un tooltip. Por defecto, 2. */
  max?: number;
  /** Texto cuando no hay etiquetas. Por defecto, «—». */
  emptyLabel?: string;
}

/** Varias etiquetas en una línea, sin ensanchar la celda. */
export function TagList({ items, max = 2, emptyLabel = '—' }: TagListProps) {
  if (items.length === 0) {
    return (
      <Typography variant="body2" component="span" sx={{ color: 'text.secondary' }}>
        {emptyLabel}
      </Typography>
    );
  }
  const shown = items.slice(0, max);
  const hidden = items.slice(max);

  return (
    <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 0.5, alignItems: 'center' }}>
      {shown.map((item) => (
        <TagChip key={item} label={item} />
      ))}
      {hidden.length > 0 && (
        <Tooltip title={hidden.join(', ')}>
          <Chip
            size="small"
            variant="outlined"
            label={`+${hidden.length}`}
            // Enfocable para que el tooltip también se lea con teclado.
            tabIndex={0}
            aria-label={`${hidden.length} más: ${hidden.join(', ')}`}
            sx={{ fontWeight: 500, color: 'text.secondary', borderColor: 'divider' }}
          />
        </Tooltip>
      )}
    </Stack>
  );
}
