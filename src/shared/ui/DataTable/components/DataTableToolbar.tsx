import type { ReactNode } from 'react';
import FilterAltOffOutlinedIcon from '@mui/icons-material/FilterAltOffOutlined';
import FilterListIcon from '@mui/icons-material/FilterList';
import Badge from '@mui/material/Badge';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';

const numberFormat = new Intl.NumberFormat('es-MX');

const pluralize = (count: number, singular: string, plural: string) =>
  `${numberFormat.format(count)} ${count === 1 ? singular : plural}`;

interface DataTableToolbarProps {
  title?: ReactNode;
  /** `null`: desconocido (no se muestra el contador). */
  totalRows: number | null;
  selectedCount: number;
  bulkActions?: ReactNode;
  actions?: ReactNode;
  columnMenu?: ReactNode;
  /** Hay al menos una columna con filtro. */
  hasFilters: boolean;
  activeFilterCount: number;
  filtersVisible: boolean;
  onToggleFilters: () => void;
  onClearFilters: () => void;
}

export function DataTableToolbar({
  title,
  totalRows,
  selectedCount,
  bulkActions,
  actions,
  columnMenu,
  hasFilters,
  activeFilterCount,
  filtersVisible,
  onToggleFilters,
  onClearFilters,
}: DataTableToolbarProps) {
  const toggleLabel = filtersVisible ? 'Ocultar filtros' : 'Mostrar filtros';

  return (
    <Stack
      sx={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 1, px: 2, pt: 1, pb: 1.5, minHeight: 56 }}
    >
      <Stack sx={{ flexGrow: 1, minWidth: 0 }}>
        {title && (
          <Typography variant="subtitle1" component="h2" sx={{ fontWeight: 600 }}>
            {title}
          </Typography>
        )}
        <Typography variant="body2" aria-live="polite" sx={{ color: 'text.secondary' }}>
          {[
            totalRows !== null && pluralize(totalRows, 'registro', 'registros'),
            selectedCount > 0 && pluralize(selectedCount, 'seleccionado', 'seleccionados'),
          ]
            .filter(Boolean)
            .join(' · ')}
        </Typography>
      </Stack>

      {selectedCount > 0 && bulkActions}
      {activeFilterCount > 0 && (
        <Button size="small" variant="text" startIcon={<FilterAltOffOutlinedIcon />} onClick={onClearFilters}>
          Limpiar filtros
        </Button>
      )}
      {hasFilters && (
        <Tooltip title={toggleLabel}>
          <IconButton
            size="small"
            aria-label={activeFilterCount > 0 ? `${toggleLabel} (${activeFilterCount} activos)` : toggleLabel}
            aria-expanded={filtersVisible}
            color={activeFilterCount > 0 ? 'primary' : 'default'}
            onClick={onToggleFilters}
          >
            <Badge badgeContent={activeFilterCount} color="primary">
              <FilterListIcon fontSize="small" />
            </Badge>
          </IconButton>
        </Tooltip>
      )}
      {columnMenu}
      {actions}
    </Stack>
  );
}
