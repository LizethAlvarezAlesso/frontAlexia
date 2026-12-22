import { useId, useState } from 'react';
import CheckIcon from '@mui/icons-material/Check';
import DensityLargeIcon from '@mui/icons-material/DensityLarge';
import DensityMediumIcon from '@mui/icons-material/DensityMedium';
import DensitySmallIcon from '@mui/icons-material/DensitySmall';
import IconButton from '@mui/material/IconButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Tooltip from '@mui/material/Tooltip';
import type { DataTableDensity } from '../types/dataTable.types';
import { getToolButtonStyles } from './dataTable.styles';

export const DENSITY_OPTIONS = [
  { value: 'compact', label: 'Compacta', icon: DensitySmallIcon },
  { value: 'normal', label: 'Estándar', icon: DensityMediumIcon },
  { value: 'comfortable', label: 'Cómoda', icon: DensityLargeIcon },
] as const satisfies readonly { value: DataTableDensity; label: string; icon: typeof DensitySmallIcon }[];

interface DataTableDensityMenuProps {
  density: DataTableDensity;
  onChange: (density: DataTableDensity) => void;
}

export function DataTableDensityMenu({ density, onChange }: DataTableDensityMenuProps) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const menuId = useId();
  const current = DENSITY_OPTIONS.find(({ value }) => value === density) ?? DENSITY_OPTIONS[1];
  const CurrentIcon = current.icon;

  return (
    <>
      <Tooltip title={`Densidad: ${current.label.toLowerCase()}`}>
        <IconButton
          sx={(theme) => getToolButtonStyles(theme, anchor !== null)}
          aria-label={`Densidad de filas (${current.label.toLowerCase()})`}
          aria-haspopup="menu"
          aria-expanded={anchor !== null}
          aria-controls={anchor ? menuId : undefined}
          onClick={(event) => setAnchor(event.currentTarget)}
        >
          <CurrentIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      <Menu id={menuId} anchorEl={anchor} open={anchor !== null} onClose={() => setAnchor(null)}>
        {DENSITY_OPTIONS.map(({ value, label }) => {
          const selected = value === density;
          return (
            <MenuItem
              key={value}
              dense
              role="menuitemradio"
              aria-checked={selected}
              selected={selected}
              onClick={() => {
                onChange(value);
                setAnchor(null);
              }}
            >
              <ListItemIcon>{selected && <CheckIcon fontSize="small" />}</ListItemIcon>
              <ListItemText primary={label} />
            </MenuItem>
          );
        })}
      </Menu>
    </>
  );
}
