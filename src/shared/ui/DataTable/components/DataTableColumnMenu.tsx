import { useId, useState } from 'react';
import CheckIcon from '@mui/icons-material/Check';
import RestartAltOutlinedIcon from '@mui/icons-material/RestartAltOutlined';
import ViewColumnOutlinedIcon from '@mui/icons-material/ViewColumnOutlined';
import Checkbox from '@mui/material/Checkbox';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import ListSubheader from '@mui/material/ListSubheader';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Tooltip from '@mui/material/Tooltip';
import type { ColumnDef, DataTableDensity } from '../types/dataTable.types';
import { getToolButtonStyles } from './dataTable.styles';
import { DENSITY_OPTIONS } from './DataTableDensityMenu';

interface DataTableColumnMenuProps<T> {
  columns: ColumnDef<T>[];
  isColumnVisible: (column: ColumnDef<T>) => boolean;
  onColumnVisibleChange: (columnId: string, visible: boolean) => void;
  /** Vuelve a las columnas configuradas. Sin él no aparece la opción. */
  onReset?: () => void;
  /** Hay cambios respecto a la configuración: habilita «Restablecer». */
  isCustomized?: boolean;
  /** Con densidad, el menú agrega esa sección: una sola configuración de la vista. */
  density?: DataTableDensity;
  onDensityChange?: (density: DataTableDensity) => void;
}

/** Configuración de la vista: columnas visibles, densidad (si la tabla la permite) y restablecer. */
export function DataTableColumnMenu<T>({
  columns,
  isColumnVisible,
  onColumnVisibleChange,
  onReset,
  isCustomized = false,
  density,
  onDensityChange,
}: DataTableColumnMenuProps<T>) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const menuId = useId();
  const visibleCount = columns.filter(isColumnVisible).length;
  const hasDensity = density !== undefined && onDensityChange !== undefined;

  return (
    <>
      <Tooltip title="Configurar columnas">
        <IconButton
          aria-label="Elegir columnas visibles"
          aria-haspopup="menu"
          aria-expanded={anchor !== null}
          aria-controls={anchor ? menuId : undefined}
          onClick={(event) => setAnchor(event.currentTarget)}
          sx={(theme) => getToolButtonStyles(theme, anchor !== null)}
        >
          <ViewColumnOutlinedIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      <Menu
        id={menuId}
        anchorEl={anchor}
        open={anchor !== null}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ list: { dense: true, sx: { minWidth: 240 } } }}
      >
        {hasDensity && <ListSubheader sx={{ lineHeight: '32px' }}>Columnas</ListSubheader>}
        {columns
          .filter(({ hideable }) => hideable !== false)
          .map((column) => {
            const visible = isColumnVisible(column);
            return (
              <MenuItem
                key={column.id}
                dense
                role="menuitemcheckbox"
                aria-checked={visible}
                // La tabla siempre conserva al menos una columna.
                disabled={visible && visibleCount === 1}
                onClick={() => onColumnVisibleChange(column.id, !visible)}
              >
                <Checkbox
                  size="small"
                  checked={visible}
                  disableRipple
                  tabIndex={-1}
                  slotProps={{ input: { 'aria-hidden': true } }}
                  sx={{ p: 0.5, mr: 1 }}
                />
                <ListItemText primary={column.header} />
              </MenuItem>
            );
          })}
        {hasDensity && <Divider component="li" role="separator" />}
        {hasDensity && <ListSubheader sx={{ lineHeight: '32px' }}>Densidad</ListSubheader>}
        {hasDensity &&
          DENSITY_OPTIONS.map(({ value, label }) => (
            <MenuItem
              key={value}
              dense
              role="menuitemradio"
              aria-checked={value === density}
              onClick={() => onDensityChange(value)}
            >
              <ListItemIcon>{value === density && <CheckIcon fontSize="small" />}</ListItemIcon>
              <ListItemText primary={label} />
            </MenuItem>
          ))}
        {onReset && <Divider component="li" role="separator" />}
        {onReset && (
          <MenuItem dense disabled={!isCustomized} onClick={onReset}>
            <ListItemIcon>
              <RestartAltOutlinedIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText primary="Restablecer columnas" />
          </MenuItem>
        )}
      </Menu>
    </>
  );
}
