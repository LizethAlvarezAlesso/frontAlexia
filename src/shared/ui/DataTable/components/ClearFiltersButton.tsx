import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlineOutlined';
import Badge from '@mui/material/Badge';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import { getToolButtonStyles } from './dataTable.styles';

interface ClearFiltersButtonProps {
  /** Columnas con filtro aplicado. */
  count: number;
  onClear: () => void;
}

/**
 * Limpia los filtros de columna; no borra datos, búsqueda, orden ni configuración. Usa el color
 * principal (no el rojo) porque no destruye información.
 */
export function ClearFiltersButton({ count, onClear }: ClearFiltersButtonProps) {
  const active = count > 0;
  const label = active
    ? `Limpiar filtros (${count} ${count === 1 ? 'columna filtrada' : 'columnas filtradas'})`
    : 'Limpiar filtros (sin filtros aplicados)';

  return (
    <Tooltip title="Limpiar filtros">
      {/* El span conserva el tooltip con el botón deshabilitado. */}
      <span>
        <IconButton
          aria-label={label}
          disabled={!active}
          onClick={onClear}
          sx={(theme) => getToolButtonStyles(theme, active)}
        >
          <Badge
            badgeContent={count}
            color="primary"
            sx={{ '& .MuiBadge-badge': { top: -6, right: -6, fontWeight: 600 } }}
          >
            <DeleteOutlineIcon fontSize="small" />
          </Badge>
        </IconButton>
      </span>
    </Tooltip>
  );
}
