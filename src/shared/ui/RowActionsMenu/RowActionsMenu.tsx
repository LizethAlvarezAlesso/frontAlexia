import { useId, useState, type ReactNode } from 'react';
import FormatListBulleted from '@mui/icons-material/FormatListBulleted';
import MoreVert from '@mui/icons-material/MoreVert';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Tooltip from '@mui/material/Tooltip';
import { ConfirmDialog } from '../ConfirmDialog/ConfirmDialog';

export interface RowActionConfirmation {
  title: string;
  message: string;
  confirmLabel?: string;
}

export interface RowAction {
  /** Identificador estable. Por defecto se usa `label`. */
  id?: string;
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
  /** `false` la oculta (p. ej. sin permiso). Por defecto, `true`. */
  visible?: boolean;
  /** Ayuda al pasar o enfocar; útil para explicar por qué está deshabilitada. */
  tooltip?: string;
  /** `destructive`: se separa del resto y se pinta como error. */
  variant?: 'default' | 'destructive';
  /** @deprecated Usa `variant: 'destructive'`. */
  destructive?: boolean;
  /** Pide confirmación antes de ejecutar `onClick`. */
  confirm?: RowActionConfirmation;
  onClick: () => void;
}

interface RowActionsMenuProps {
  /** Nombre del registro, para lectores de pantalla. */
  label: string;
  actions: RowAction[];
  /** Bloquea el menú completo (p. ej. mientras la fila procesa algo). */
  disabled?: boolean;
  /** `dots`: tres puntos (por defecto). `list`: botón delineado con icono de lista, para tablas. */
  trigger?: 'dots' | 'list';
}

const isDestructive = (action: RowAction) => action.variant === 'destructive' || action.destructive === true;

/**
 * Menú contextual de una fila o tarjeta. Las acciones destructivas van al final, separadas, en
 * color de error y con su propio texto: no dependen solo del color.
 */
export function RowActionsMenu({ label, actions, disabled = false, trigger = 'dots' }: RowActionsMenuProps) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [confirming, setConfirming] = useState<RowAction>();
  const menuId = useId();

  const visible = actions.filter((action) => action.visible !== false);
  const regular = visible.filter((action) => !isDestructive(action));
  const destructive = visible.filter(isDestructive);
  if (visible.length === 0) return null;

  const run = (action: RowAction) => {
    if (action.disabled) return;
    setAnchor(null);
    if (action.confirm) setConfirming(action);
    else action.onClick();
  };

  const renderItem = (action: RowAction) => {
    const danger = isDestructive(action);
    const item = (
      <MenuItem
        key={action.id ?? action.label}
        // `aria-disabled` en lugar de `disabled`: sigue enfocable y su ayuda se puede leer.
        aria-disabled={action.disabled || undefined}
        onClick={() => run(action)}
        sx={[
          danger && { color: 'statusText.error' },
          Boolean(action.disabled) &&
            ((theme) => ({ opacity: (theme.vars ?? theme).palette.action.disabledOpacity, cursor: 'default' })),
        ]}
      >
        {action.icon && <ListItemIcon sx={{ color: 'inherit' }}>{action.icon}</ListItemIcon>}
        <ListItemText primary={action.label} />
      </MenuItem>
    );
    return action.tooltip ? (
      <Tooltip key={action.id ?? action.label} title={action.tooltip} placement="left" describeChild>
        {item}
      </Tooltip>
    ) : (
      item
    );
  };

  return (
    <>
      <Tooltip title={disabled ? '' : 'Acciones'}>
        <span>
          <IconButton
            aria-label={`Acciones de ${label}`}
            aria-haspopup="menu"
            aria-expanded={anchor !== null}
            aria-controls={anchor ? menuId : undefined}
            disabled={disabled}
            onClick={(event) => setAnchor(event.currentTarget)}
            sx={(theme) => ({
              width: { xs: theme.alexia.layout.touchTarget, md: trigger === 'list' ? 36 : 32 },
              height: { xs: theme.alexia.layout.touchTarget, md: trigger === 'list' ? 36 : 32 },
              ...(trigger === 'list' && {
                borderRadius: 1.25,
                border: 1,
                borderColor: anchor ? 'primary.main' : 'divider',
                color: anchor ? 'primary.main' : 'text.secondary',
                bgcolor: 'background.paper',
                '&:hover': {
                  color: 'primary.main',
                  borderColor: theme.alpha((theme.vars ?? theme).palette.primary.main, 0.5),
                  bgcolor: theme.alpha((theme.vars ?? theme).palette.primary.main, 0.08),
                },
                '&.Mui-disabled': { bgcolor: 'background.paper', borderColor: 'divider' },
              }),
            })}
          >
            {trigger === 'list' ? <FormatListBulleted fontSize="small" /> : <MoreVert fontSize="small" />}
          </IconButton>
        </span>
      </Tooltip>
      <Menu
        id={menuId}
        anchorEl={anchor}
        open={anchor !== null}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        {regular.map(renderItem)}
        {regular.length > 0 && destructive.length > 0 && <Divider component="li" role="separator" />}
        {destructive.map(renderItem)}
      </Menu>
      {confirming?.confirm && (
        <ConfirmDialog
          open
          title={confirming.confirm.title}
          message={confirming.confirm.message}
          confirmLabel={confirming.confirm.confirmLabel ?? confirming.label}
          destructive={isDestructive(confirming)}
          onClose={() => setConfirming(undefined)}
          onConfirm={() => {
            const action = confirming;
            setConfirming(undefined);
            action.onClick();
          }}
        />
      )}
    </>
  );
}
