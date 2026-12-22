import type { ReactNode } from 'react';
import FilterListIcon from '@mui/icons-material/FilterList';
import TuneIcon from '@mui/icons-material/Tune';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { getToolButtonStyles } from './dataTable.styles';

const numberFormat = new Intl.NumberFormat('es-MX');

const pluralize = (count: number, singular: string, plural: string) =>
  `${numberFormat.format(count)} ${count === 1 ? singular : plural}`;

export interface ToolbarFilterButton {
  /** `toggle`: muestra u oculta el panel de filtros. `drawer`: abre el cajón de filtros. */
  kind: 'toggle' | 'drawer';
  expanded: boolean;
  onClick: () => void;
  /** Filtros aplicados que viven en ese panel o cajón. */
  count: number;
}

interface DataTableToolbarProps {
  /** Botón «agregar» a la izquierda. Solo aparece si el módulo lo configura (y el permiso lo permite). */
  /** Botón «+» ya armado (`DataTableAddButton`). Solo si el módulo lo configura y el permiso lo permite. */
  addButton?: ReactNode;
  title?: ReactNode;
  description?: ReactNode;
  /** `null`: no se muestra (desconocido, o ya lo informa la paginación). */
  totalRows: number | null;
  selectedCount: number;
  bulkActions?: ReactNode;
  actions?: ReactNode;
  /** Buscador ya armado (`DataTableSearch`). */
  search?: ReactNode;
  /** Filtros rápidos en línea, junto al buscador. */
  quickFilters?: ReactNode;
  filterButton?: ToolbarFilterButton;
  exportButton?: ReactNode;
  clearFiltersButton?: ReactNode;
  densityMenu?: ReactNode;
  columnMenu?: ReactNode;
}

/**
 * Barra compacta integrada al contenedor. Izquierda: agregar, identidad y búsqueda. Derecha:
 * acciones propias y herramientas (exportar, limpiar filtros, panel de filtros, configuración).
 * En pantallas angostas el buscador ocupa todo el ancho y las herramientas pasan a otra línea.
 */
export function DataTableToolbar({
  addButton,
  title,
  description,
  totalRows,
  selectedCount,
  bulkActions,
  actions,
  search,
  quickFilters,
  filterButton,
  exportButton,
  clearFiltersButton,
  densityMenu,
  columnMenu,
}: DataTableToolbarProps) {
  const summary = [
    totalRows !== null && pluralize(totalRows, 'registro', 'registros'),
    selectedCount > 0 && pluralize(selectedCount, 'seleccionado', 'seleccionados'),
  ]
    .filter(Boolean)
    .join(' · ');

  const filterLabel =
    filterButton?.kind === 'drawer' ? 'Filtros' : filterButton?.expanded ? 'Ocultar filtros' : 'Mostrar filtros';

  const hasIdentity = Boolean(title || description || summary);

  return (
    <Stack
      direction="row"
      sx={{ flexWrap: 'wrap', alignItems: 'center', columnGap: 1.5, rowGap: 1.5, px: 2, py: 1.5 }}
    >
      {addButton}

      {hasIdentity && (
        <Box sx={{ flex: '1 1 200px', minWidth: 0 }}>
          {title && (
            <Typography variant="subtitle1" component="h2" sx={{ fontWeight: 600 }}>
              {title}
            </Typography>
          )}
          {description && (
            <Typography variant="body2" component="div" sx={{ color: 'text.secondary' }}>
              {description}
            </Typography>
          )}
          {summary && (
            <Typography variant="body2" aria-live="polite" sx={{ color: 'text.secondary' }}>
              {summary}
            </Typography>
          )}
        </Box>
      )}

      {search && <Box sx={{ flex: { xs: '1 1 100%', sm: '0 1 360px' }, minWidth: 0 }}>{search}</Box>}
      {quickFilters}

      <Stack
        direction="row"
        sx={{ alignItems: 'center', gap: 1, flexWrap: 'wrap', ml: 'auto', justifyContent: 'flex-end' }}
      >
        {selectedCount > 0 && bulkActions}
        {actions}
        {exportButton}
        {clearFiltersButton}
        {filterButton && (
          <Tooltip title={filterLabel}>
            <IconButton
              aria-label={filterButton.count > 0 ? `${filterLabel} (${filterButton.count} activos)` : filterLabel}
              aria-expanded={filterButton.expanded}
              aria-haspopup={filterButton.kind === 'drawer' ? 'dialog' : undefined}
              onClick={filterButton.onClick}
              sx={(theme) => getToolButtonStyles(theme, filterButton.expanded || filterButton.count > 0)}
            >
              <Badge badgeContent={filterButton.count} color="primary" sx={{ '& .MuiBadge-badge': { top: -6, right: -6 } }}>
                {filterButton.kind === 'drawer' ? <TuneIcon fontSize="small" /> : <FilterListIcon fontSize="small" />}
              </Badge>
            </IconButton>
          </Tooltip>
        )}
        {densityMenu}
        {columnMenu}
      </Stack>
    </Stack>
  );
}
