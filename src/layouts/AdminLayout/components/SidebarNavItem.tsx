import { useId, useState, type MouseEvent, type ReactNode } from 'react';
import ExpandMore from '@mui/icons-material/ExpandMore';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Collapse from '@mui/material/Collapse';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Tooltip from '@mui/material/Tooltip';
import type { Theme } from '@mui/material/styles';
import { Link, useLocation } from 'react-router';
import type { NavigationItem } from '../types/navigation.types';
import { getNavigationLinks, hasActiveDescendant, isPathActive } from '../utils/navigation.utils';

const ICON_SIZE = 24;
/** Con 12 px del menú + 12 px propios, el icono queda centrado en el riel de 72 px y no se mueve al expandir. */
const ITEM_PADDING = 1.5;

const rowStyles = (theme: Theme) => ({
  minHeight: theme.alexia.layout.touchTarget,
  px: ITEM_PADDING,
  py: 0.5,
  gap: 1.5,
  borderRadius: `${theme.alexia.radius.sm}px`,
  color: theme.alexia.onDarkText.secondary,
  whiteSpace: 'nowrap',
  overflow: 'hidden',
});

const buttonStyles = (theme: Theme) => ({
  ...rowStyles(theme),
  transition: theme.transitions.create(['background-color', 'color'], {
    duration: theme.alexia.motion.duration.hover,
  }),
  '&:hover': { color: theme.alexia.onDarkText.primary },
  '&.Mui-focusVisible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: -2 },
  '&.Mui-selected, &.Mui-selected:hover, &.Mui-selected.Mui-focusVisible': {
    // Violeta de marca en ambos esquemas: con texto blanco cumple contraste AA.
    bgcolor: theme.alexia.colors.primary,
    color: theme.alexia.onDarkText.primary,
  },
  '&.Mui-selected.Mui-focusVisible': { outlineColor: theme.alexia.onDarkText.primary },
});

interface RowContentProps {
  item: NavigationItem;
  isCollapsed: boolean;
  isEmphasized?: boolean;
  end?: ReactNode;
}

/** Icono + texto + extremo derecho. Contraído, el texto sigue disponible para lectores de pantalla. */
function RowContent({ item, isCollapsed, isEmphasized = false, end }: RowContentProps) {
  const fade = (theme: Theme) => ({
    opacity: isCollapsed ? 0 : 1,
    transition: theme.transitions.create('opacity', { duration: theme.alexia.motion.duration.layout }),
  });
  return (
    <>
      <ListItemIcon sx={{ minWidth: ICON_SIZE, color: 'inherit' }}>{item.icon}</ListItemIcon>
      <Box
        component="span"
        sx={[
          { flexGrow: 1, overflow: 'hidden', textOverflow: 'ellipsis', typography: 'body2', fontWeight: isEmphasized ? 600 : 500 },
          fade,
        ]}
      >
        {item.label}
      </Box>
      {end && (
        <Box component="span" sx={[{ display: 'inline-flex', flexShrink: 0 }, fade]}>
          {end}
        </Box>
      )}
    </>
  );
}

const Badge = ({ value }: { value: string | number }) => (
  <Chip component="span" size="small" color="primary" label={value} sx={{ height: 20, fontSize: '0.6875rem' }} />
);

export interface SidebarNavItemProps {
  item: NavigationItem;
  isCollapsed: boolean;
  onNavigate?: () => void;
  /** Nivel de anidación, para la sangría. */
  depth?: number;
}

/** Elemento del menú: enlace, submenú o módulo aún no disponible. Se anida sin límite de niveles. */
export function SidebarNavItem({ item, isCollapsed, onNavigate, depth = 0 }: SidebarNavItemProps) {
  const { pathname } = useLocation();
  const submenuId = useId();
  const isChildActive = hasActiveDescendant(item, pathname);
  // Hasta que el usuario decida, el submenú se abre solo si contiene la página actual.
  const [openPreference, setOpenPreference] = useState<boolean | null>(null);
  const [flyoutAnchor, setFlyoutAnchor] = useState<HTMLElement | null>(null);

  const indent = { pl: depth * 2 };
  const tooltipProps = { placement: 'right', arrow: true } as const;

  if (item.enabled === false) {
    return (
      <ListItem disablePadding sx={indent}>
        <Tooltip title={isCollapsed ? `${item.label} (próximamente)` : ''} describeChild {...tooltipProps}>
          <Box
            sx={[
              rowStyles,
              (theme) => ({ display: 'flex', alignItems: 'center', width: '100%', color: theme.alexia.onDarkText.muted }),
            ]}
          >
            <RowContent
              item={item}
              isCollapsed={isCollapsed}
              end={
                <Box component="span" sx={{ typography: 'caption' }}>
                  Pronto
                </Box>
              }
            />
          </Box>
        </Tooltip>
      </ListItem>
    );
  }

  if (item.children && item.children.length > 0) {
    const isOpen = !isCollapsed && (openPreference ?? isChildActive);
    const isFlyoutOpen = isCollapsed && flyoutAnchor !== null;
    const handleClick = (event: MouseEvent<HTMLElement>) =>
      isCollapsed ? setFlyoutAnchor(event.currentTarget) : setOpenPreference(!isOpen);

    return (
      <ListItem disablePadding sx={[indent, { display: 'block' }]}>
        <Tooltip title={isCollapsed ? item.label : ''} {...tooltipProps}>
          <ListItemButton
            onClick={handleClick}
            // Contraído o cerrado, el padre señala que la página actual está dentro.
            selected={isChildActive && !isOpen}
            aria-expanded={isOpen || isFlyoutOpen}
            aria-haspopup={isCollapsed ? 'menu' : undefined}
            aria-controls={isOpen ? submenuId : undefined}
            sx={buttonStyles}
          >
            <RowContent
              item={item}
              isCollapsed={isCollapsed}
              isEmphasized={isChildActive}
              end={
                <ExpandMore
                  fontSize="small"
                  sx={(theme) => ({
                    transform: isOpen ? 'rotate(180deg)' : 'none',
                    transition: theme.transitions.create('transform', { duration: theme.alexia.motion.duration.layout }),
                  })}
                />
              }
            />
          </ListItemButton>
        </Tooltip>

        <Collapse in={isOpen} unmountOnExit>
          <List id={submenuId} disablePadding sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 0.5, pt: 0.5 }}>
            {item.children.map((child) => (
              <SidebarNavItem
                key={child.id}
                item={child}
                isCollapsed={isCollapsed}
                onNavigate={onNavigate}
                depth={depth + 1}
              />
            ))}
          </List>
        </Collapse>

        <Menu
          open={isFlyoutOpen}
          anchorEl={flyoutAnchor}
          onClose={() => setFlyoutAnchor(null)}
          anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
          slotProps={{ list: { 'aria-label': item.label } }}
        >
          {getNavigationLinks(item.children).map(({ id, label, path }) => (
            <MenuItem
              key={id}
              component={Link}
              to={path}
              selected={isPathActive(path, pathname)}
              onClick={() => {
                setFlyoutAnchor(null);
                onNavigate?.();
              }}
              sx={(theme) => ({
                minHeight: { xs: theme.alexia.layout.touchTarget, sm: theme.alexia.layout.touchTarget },
              })}
            >
              {label}
            </MenuItem>
          ))}
        </Menu>
      </ListItem>
    );
  }

  if (!item.path) return null;
  const isActive = isPathActive(item.path, pathname);

  return (
    <ListItem disablePadding sx={indent}>
      <Tooltip title={isCollapsed ? item.label : ''} {...tooltipProps}>
        <ListItemButton
          component={Link}
          to={item.path}
          selected={isActive}
          aria-current={isActive ? 'page' : undefined}
          onClick={onNavigate}
          sx={buttonStyles}
        >
          <RowContent
            item={item}
            isCollapsed={isCollapsed}
            isEmphasized={isActive}
            end={item.badge !== undefined && <Badge value={item.badge} />}
          />
        </ListItemButton>
      </Tooltip>
    </ListItem>
  );
}
