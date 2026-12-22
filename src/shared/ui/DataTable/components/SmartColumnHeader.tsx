import { useId, useState } from 'react';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ClearIcon from '@mui/icons-material/Clear';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import IconButton from '@mui/material/IconButton';
import Popover from '@mui/material/Popover';
import Stack from '@mui/material/Stack';
import type { Theme } from '@mui/material/styles';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { FilterControl } from '../filters/FilterControl';
import type { ColumnDef, ColumnFilterConfig, FilterValue, SortDirection, TableFilter } from '../types/dataTable.types';
import { formatFilterValue, isEmptyFilterValue } from '../utils/filter.utils';

/** Tipos que caben en la celda como un solo campo; el resto se edita en una ventana flotante. */
const INLINE_TYPES = new Set<ColumnFilterConfig<unknown>['type']>(['text', 'number', 'select', 'boolean', 'multiSelect']);

/**
 * Campo sin bordes que, en reposo, se lee como un título de columna. El borde aparece al pasar el
 * puntero y el foco lo marca con el color principal. Con valor, un velo del primario lo distingue.
 * `&&` duplica la especificidad para ganar a los estilos propios del campo de filtro.
 */
const getSmartFieldStyles = (theme: Theme, active: boolean) => {
  const { primary } = (theme.vars ?? theme).palette;
  return {
    flex: 1,
    minWidth: 0,
    '&& .MuiFormControl-root, & .MuiInputBase-root': { width: '100%', minWidth: 0 },
    '&& .MuiInputBase-root': {
      typography: 'body2',
      fontWeight: 600,
      color: active ? 'primary.main' : 'text.primary',
      bgcolor: active ? theme.alpha(primary.main, 0.1) : 'transparent',
      borderRadius: 1,
      '@media (prefers-reduced-motion: no-preference)': {
        transition: theme.transitions.create(['background-color', 'color'], {
          duration: theme.transitions.duration.shortest,
        }),
      },
    },
    '&& .MuiInputBase-root:hover': { bgcolor: theme.alpha(primary.main, active ? 0.14 : 0.06) },
    '&& .MuiOutlinedInput-notchedOutline': { borderColor: 'transparent' },
    '&& .MuiInputBase-root:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'transparent' },
    '&& .MuiInputBase-root.Mui-focused .MuiOutlinedInput-notchedOutline': {
      borderColor: 'primary.main',
      borderWidth: 2,
    },
    '&& .MuiInputBase-input': { py: 0.5, px: 1 },
    '&& .MuiInputBase-input::placeholder': { color: 'text.primary', opacity: 1, fontWeight: 600 },
    '&& .MuiSelect-icon': { color: 'text.secondary' },
  };
};

interface SmartColumnHeaderProps<T> {
  column: ColumnDef<T>;
  config: ColumnFilterConfig<T>;
  filter: TableFilter | undefined;
  /** Remonta el control al limpiar desde fuera (descarta el borrador del debounce). */
  controlKey: string;
  onFilterChange: (value: FilterValue | undefined) => void;
  sortable: boolean;
  sortDirection: SortDirection | undefined;
  onToggleSort: () => void;
}

/**
 * Encabezado inteligente: el nombre de la columna es el placeholder de su filtro. Sin valor se ve
 * como un título; con valor muestra lo aplicado y un botón para quitarlo. Si la columna se ordena,
 * un botón discreto aparece al pasar el puntero, al enfocar o cuando el orden está activo.
 */
export function SmartColumnHeader<T>({
  column,
  config,
  filter,
  controlKey,
  onFilterChange,
  sortable,
  sortDirection,
  onToggleSort,
}: SmartColumnHeaderProps<T>) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const popoverId = useId();
  const active = filter !== undefined && !isEmptyFilterValue(filter.value);
  const isInline = INLINE_TYPES.has(config.type);
  const { header } = column;

  const sortLabel =
    sortDirection === 'asc'
      ? `Ordenar ${header} de forma descendente`
      : sortDirection === 'desc'
        ? `Quitar orden de ${header}`
        : `Ordenar por ${header}`;

  return (
    <Stack direction="row" sx={{ alignItems: 'center', gap: 0.25, minWidth: 0 }}>
      {isInline ? (
        <Box sx={(theme) => getSmartFieldStyles(theme, active)}>
          <FilterControl
            key={controlKey}
            config={config}
            label={header}
            placeholder={header}
            value={filter?.value}
            onChange={onFilterChange}
          />
        </Box>
      ) : (
        <>
          <ButtonBase
            aria-label={`Filtrar ${header}`}
            aria-haspopup="dialog"
            aria-expanded={anchor !== null}
            aria-controls={anchor ? popoverId : undefined}
            onClick={(event) => setAnchor(event.currentTarget)}
            sx={(theme) => ({
              flex: 1,
              minWidth: 0,
              justifyContent: 'space-between',
              gap: 0.5,
              px: 1,
              py: 0.5,
              borderRadius: 1,
              typography: 'body2',
              fontWeight: 600,
              color: active ? 'primary.main' : 'text.primary',
              bgcolor: active ? theme.alpha((theme.vars ?? theme).palette.primary.main, 0.1) : 'transparent',
              '&:hover': { bgcolor: theme.alpha((theme.vars ?? theme).palette.primary.main, active ? 0.14 : 0.06) },
              '&.Mui-focusVisible': { outline: 2, outlineColor: 'primary.main', outlineOffset: -2 },
            })}
          >
            <Typography component="span" variant="body2" noWrap sx={{ fontWeight: 'inherit', color: 'inherit' }}>
              {active && filter ? formatFilterValue(filter, config) : header}
            </Typography>
            <ArrowDropDownIcon fontSize="small" sx={{ color: 'text.secondary' }} />
          </ButtonBase>
          {active && (
            <Tooltip title={`Limpiar filtro ${header}`}>
              <IconButton size="small" aria-label={`Limpiar filtro ${header}`} onClick={() => onFilterChange(undefined)} sx={{ p: 0.25 }}>
                <ClearIcon sx={{ fontSize: 16 }} />
              </IconButton>
            </Tooltip>
          )}
          <Popover
            id={popoverId}
            open={anchor !== null}
            anchorEl={anchor}
            onClose={() => setAnchor(null)}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
            slotProps={{ paper: { role: 'dialog', 'aria-label': `Filtro ${header}`, sx: { p: 2, minWidth: 240 } } }}
          >
            <Typography variant="caption" component="div" sx={{ color: 'text.secondary', fontWeight: 600, mb: 1 }}>
              {header}
            </Typography>
            <FilterControl
              key={controlKey}
              config={config}
              label={header}
              value={filter?.value}
              onChange={onFilterChange}
            />
          </Popover>
        </>
      )}

      {sortable && (
        <Tooltip title={sortLabel}>
          <IconButton
            size="small"
            aria-label={sortLabel}
            onClick={onToggleSort}
            className="DataTable-sortButton"
            sx={{
              p: 0.25,
              color: sortDirection ? 'primary.main' : 'text.secondary',
              opacity: sortDirection ? 1 : 0,
              '&:focus-visible': { opacity: 1 },
            }}
          >
            <ArrowUpwardIcon
              sx={{
                fontSize: 16,
                transform: sortDirection === 'desc' ? 'rotate(180deg)' : undefined,
                '@media (prefers-reduced-motion: no-preference)': { transition: 'transform 150ms' },
              }}
            />
          </IconButton>
        </Tooltip>
      )}
    </Stack>
  );
}
