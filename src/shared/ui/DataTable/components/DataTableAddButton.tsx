import { useId, useState } from 'react';
import AddIcon from '@mui/icons-material/Add';
import IconButton from '@mui/material/IconButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Tooltip from '@mui/material/Tooltip';
import type { DataTableAddAction } from '../types/dataTable.types';
import { getAddButtonStyles } from './dataTable.styles';

interface DataTableAddButtonProps {
  actions: DataTableAddAction[];
  /** Nombre del botón cuando hay varias acciones. */
  label: string;
}

/**
 * Botón «+» de la toolbar. Con una acción la ejecuta; con varias abre un menú. Una acción
 * deshabilitada explica por qué en su tooltip (o en su texto secundario, dentro del menú).
 */
export function DataTableAddButton({ actions, label }: DataTableAddButtonProps) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const menuId = useId();
  if (actions.length === 0) return null;

  const [single] = actions;
  const isMenu = actions.length > 1;
  const allDisabled = actions.every((action) => action.disabled);
  const buttonLabel = isMenu ? label : single.label;
  const tooltip = allDisabled ? (single.disabledReason ?? buttonLabel) : buttonLabel;

  return (
    <>
      <Tooltip title={tooltip}>
        {/* El span conserva el tooltip con el botón deshabilitado. */}
        <span>
          <IconButton
            aria-label={buttonLabel}
            aria-haspopup={isMenu ? 'menu' : undefined}
            aria-expanded={isMenu ? anchor !== null : undefined}
            aria-controls={isMenu && anchor ? menuId : undefined}
            disabled={allDisabled}
            onClick={(event) => (isMenu ? setAnchor(event.currentTarget) : single.onClick())}
            sx={(theme) => ({ ...getAddButtonStyles(theme), '&.Mui-disabled': { opacity: 0.6 } })}
          >
            <AddIcon />
          </IconButton>
        </span>
      </Tooltip>
      {isMenu && (
        <Menu id={menuId} anchorEl={anchor} open={anchor !== null} onClose={() => setAnchor(null)}>
          {actions.map((action) => (
            <MenuItem
              key={action.id ?? action.label}
              disabled={action.disabled}
              onClick={() => {
                setAnchor(null);
                action.onClick();
              }}
            >
              {action.icon && <ListItemIcon>{action.icon}</ListItemIcon>}
              <ListItemText primary={action.label} secondary={action.disabled ? action.disabledReason : undefined} />
            </MenuItem>
          ))}
        </Menu>
      )}
    </>
  );
}
