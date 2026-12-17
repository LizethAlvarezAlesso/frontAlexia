import { useState, type ReactNode } from 'react';
import Logout from '@mui/icons-material/Logout';
import KeyOutlined from '@mui/icons-material/KeyOutlined';
import PersonOutlined from '@mui/icons-material/PersonOutlined';
import SettingsOutlined from '@mui/icons-material/SettingsOutlined';
import TuneOutlined from '@mui/icons-material/TuneOutlined';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import MenuItem from '@mui/material/MenuItem';
import MenuList from '@mui/material/MenuList';
import Popover from '@mui/material/Popover';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { useNavigate } from 'react-router';
import { AUTH_ROUTES, CanAccess, ROLE_LABELS, useAuth } from '@features/auth';
import { getInitials } from '@shared/lib';

interface MenuEntryProps {
  icon: ReactNode;
  label: string;
  /** Sin acción, la opción aún no está disponible. */
  onClick?: () => void;
}

function MenuEntry({ icon, label, onClick }: MenuEntryProps) {
  return (
    <MenuItem
      disabled={!onClick}
      onClick={onClick}
      sx={(theme) => ({
        // MUI reduce el alto desde sm: se fija también ahí para tabletas.
        minHeight: { xs: theme.alexia.layout.touchTarget, sm: theme.alexia.layout.touchTarget },
        '&.Mui-disabled': { opacity: 0.7 },
      })}
    >
      <ListItemIcon>{icon}</ListItemIcon>
      <ListItemText>{label}</ListItemText>
      {!onClick && (
        <Typography variant="caption" sx={{ color: 'text.secondary', ml: 2 }}>
          Pronto
        </Typography>
      )}
    </MenuItem>
  );
}

export function UserMenu({ onOpenPreferences }: { onOpenPreferences: () => void }) {
  const { user, logout, isLoggingOut } = useAuth();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const navigate = useNavigate();
  if (!user) return null;

  const close = () => setAnchor(null);

  return (
    <>
      <Tooltip title="Tu cuenta">
        <IconButton
          aria-label={`Cuenta de ${user.name}`}
          aria-haspopup="menu"
          aria-expanded={anchor !== null}
          onClick={(event) => setAnchor(event.currentTarget)}
          sx={(theme) => ({ width: theme.alexia.layout.touchTarget, height: theme.alexia.layout.touchTarget })}
        >
          <Avatar
            sx={(theme) => ({
              width: 32,
              height: 32,
              fontSize: '0.8125rem',
              fontWeight: 600,
              color: 'common.white',
              bgcolor: (theme.vars ?? theme).palette.sidebar.activeBackground,
            })}
          >
            {getInitials(user.name)}
          </Avatar>
        </IconButton>
      </Tooltip>
      <Popover
        open={anchor !== null}
        anchorEl={anchor}
        onClose={close}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          paper: {
            sx: (theme) => ({
              width: 280,
              borderRadius: `${theme.alexia.radius.md}px`,
              boxShadow: theme.alexia.elevation.lg,
            }),
          },
        }}
      >
        <Box sx={{ px: 2, py: 1.5, overflowWrap: 'anywhere' }}>
          <Typography variant="subtitle2">{user.name}</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {user.email}
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            {user.roleNames?.join(', ') ?? (user.role ? ROLE_LABELS[user.role] : '')}
          </Typography>
        </Box>
        <Divider />
        <MenuList autoFocusItem={anchor !== null} aria-label="Cuenta">
          <MenuEntry icon={<PersonOutlined fontSize="small" />} label="Mi perfil" />
          <MenuEntry
            icon={<TuneOutlined fontSize="small" />}
            label="Personalizar apariencia"
            onClick={() => {
              close();
              onOpenPreferences();
            }}
          />
          <MenuEntry
            icon={<KeyOutlined fontSize="small" />}
            label="Cambiar contraseña"
            onClick={() => {
              close();
              void navigate(AUTH_ROUTES.changePassword);
            }}
          />
          <CanAccess permission="settings:read">
            <MenuEntry icon={<SettingsOutlined fontSize="small" />} label="Configuración" />
          </CanAccess>
          <Divider component="li" />
          <MenuEntry
            icon={<Logout fontSize="small" />}
            label={isLoggingOut ? 'Cerrando sesión…' : 'Cerrar sesión'}
            onClick={() => {
              if (!isLoggingOut) logout();
            }}
          />
        </MenuList>
      </Popover>
    </>
  );
}
