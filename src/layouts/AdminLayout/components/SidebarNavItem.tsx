import { useId, useState, type MouseEvent, type ReactNode } from 'react';
import ExpandMore from '@mui/icons-material/ExpandMore';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Collapse from '@mui/material/Collapse';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Tooltip from '@mui/material/Tooltip';
import { useTheme, type Theme } from '@mui/material/styles';
import { Link, useLocation } from 'react-router';
import { SidebarExpansionContext, useSidebarExpansion } from '../hooks/useSidebarExpansion';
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
  color: (theme.vars ?? theme).palette.sidebar.textSecondary,
  whiteSpace: 'nowrap',
  overflow: 'hidden',
});

const buttonStyles = (theme: Theme) => ({
  ...rowStyles(theme),
  transition: theme.transitions.create(['background-color', 'color'], {
    duration: theme.alexia.motion.duration.hover,
  }),
  '&:hover': {
    color: (theme.vars ?? theme).palette.sidebar.text,
    bgcolor: (theme.vars ?? theme).palette.sidebar.hoverBackground,
  },
  '&.Mui-focusVisible': { outline: '2px solid', outlineColor: (theme.vars ?? theme).palette.sidebar.focusRing, outlineOffset: -2 },
  '&.Mui-selected, &.Mui-selected:hover, &.Mui-selected.Mui-focusVisible': {
    // Primario de la paleta en ambos esquemas: con texto blanco cumple contraste AA.
    bgcolor: (theme.vars ?? theme).palette.sidebar.activeBackground,
    color: (theme.vars ?? theme).palette.sidebar.activeText,
    '& .MuiListItemIcon-root': { color: (theme.vars ?? theme).palette.sidebar.activeIcon },
  },
  '&.Mui-selected.Mui-focusVisible': { outlineColor: (theme.vars ?? theme).palette.sidebar.text },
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

/** Cerrado apunta a la derecha (›) y abierto hacia abajo (⌄): la forma acompaña al color. */
const Chevron = ({ isOpen }: { isOpen: boolean }) => (
  <ExpandMore
    fontSize="small"
    sx={(theme) => ({
      transform: isOpen ? 'none' : 'rotate(-90deg)',
      transition: theme.transitions.create('transform', {
        duration: theme.alexia.motion.duration.layout,
        easing: theme.alexia.motion.easing.out,
      }),
    })}
  />
);

const Badge = ({ value }: { value: string | number }) => (
  <Chip component="span" size="small" color="primary" label={value} sx={{ height: 20, fontSize: '0.6875rem' }} />
);

export interface SidebarNavItemProps {
  item: NavigationItem;
  isCollapsed: boolean;
  onNavigate?: () => void;
  /** Nivel de anidación, para la sangría. */
  depth?: number;
  /** Ids de los submenús que contienen a este elemento, de la raíz hacia abajo. */
  ancestors?: readonly string[];
}

/** Elemento del menú: enlace, submenú o módulo aún no disponible. Se anida sin límite de niveles. */
export function SidebarNavItem({ item, isCollapsed, onNavigate, depth = 0, ancestors = [] }: SidebarNavItemProps) {
  const { pathname } = useLocation();
  const theme = useTheme();
  const submenuId = useId();
  const { expansion, isRoot } = useSidebarExpansion();
  const isChildActive = hasActiveDescendant(item, pathname);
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
              (theme) => ({ display: 'flex', alignItems: 'center', width: '100%', color: (theme.vars ?? theme).palette.sidebar.disabledText }),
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
    const { children, path } = item;
    // Hasta que el usuario elija, se abre solo si contiene la página actual.
    const isOpen = !isCollapsed && expansion.isOpen(ancestors, item.id, isChildActive);
    const isFlyoutOpen = isCollapsed && flyoutAnchor !== null;
    const isSelfActive = isPathActive(path, pathname);
    // Cerrado o contraído, el padre señala que la página actual está dentro.
    const isSelected = isSelfActive || (isChildActive && !isOpen);
    const toggle = () => expansion.toggle(ancestors, item.id, isOpen);
    const openFlyout = (event: MouseEvent<HTMLElement>) => setFlyoutAnchor(event.currentTarget);
    const content = (
      <RowContent
        item={item}
        isCollapsed={isCollapsed}
        isEmphasized={isSelfActive || isChildActive}
        end={path === undefined && <Chevron isOpen={isOpen} />}
      />
    );

    const tree = (
      <ListItem disablePadding sx={[indent, { display: 'block', position: 'relative' }]}>
        <Tooltip title={isCollapsed ? item.label : ''} {...tooltipProps}>
          {path === undefined ? (
            <ListItemButton
              onClick={isCollapsed ? openFlyout : toggle}
              selected={isSelected}
              aria-expanded={isOpen || isFlyoutOpen}
              aria-haspopup={isCollapsed ? 'menu' : undefined}
              aria-controls={isOpen ? submenuId : undefined}
              sx={buttonStyles}
            >
              {content}
            </ListItemButton>
          ) : (
            // Con ruta propia: el enlace navega y el chevron, aparte, abre los hijos.
            <ListItemButton
              component={Link}
              to={path}
              selected={isSelected}
              aria-current={isSelfActive ? 'page' : undefined}
              aria-haspopup={isCollapsed ? 'menu' : undefined}
              aria-expanded={isCollapsed ? isFlyoutOpen : undefined}
              onClick={(event: MouseEvent<HTMLElement>) => {
                if (isCollapsed) {
                  event.preventDefault();
                  openFlyout(event);
                } else onNavigate?.();
              }}
              sx={[buttonStyles, !isCollapsed && { pr: 6 }]}
            >
              {content}
            </ListItemButton>
          )}
        </Tooltip>
        {path !== undefined && !isCollapsed && (
          <IconButton
            size="small"
            onClick={toggle}
            aria-label={`${isOpen ? 'Ocultar' : 'Mostrar'} submódulos de ${item.label}`}
            aria-expanded={isOpen}
            aria-controls={isOpen ? submenuId : undefined}
            sx={(t) => ({
              position: 'absolute',
              top: (t.alexia.layout.touchTarget - 32) / 2,
              right: 4,
              width: 32,
              height: 32,
              color: 'inherit',
              '&.Mui-focusVisible': { outline: '2px solid', outlineColor: (t.vars ?? t).palette.sidebar.focusRing },
            })}
          >
            <Chevron isOpen={isOpen} />
          </IconButton>
        )}

        <Collapse in={isOpen} timeout={theme.alexia.motion.duration.layout} easing={theme.alexia.motion.easing.out} unmountOnExit>
          <List id={submenuId} disablePadding sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 0.5, pt: 0.5 }}>
            {children.map((child) => (
              <SidebarNavItem
                key={child.id}
                item={child}
                isCollapsed={isCollapsed}
                onNavigate={onNavigate}
                depth={depth + 1}
                ancestors={[...ancestors, item.id]}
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
          {getNavigationLinks([item]).map(({ id, label, path: linkPath }) => (
            <MenuItem
              key={id}
              component={Link}
              to={linkPath}
              selected={isPathActive(linkPath, pathname)}
              aria-current={isPathActive(linkPath, pathname) ? 'page' : undefined}
              onClick={() => {
                setFlyoutAnchor(null);
                onNavigate?.();
              }}
              sx={(t) => ({
                minHeight: { xs: t.alexia.layout.touchTarget, sm: t.alexia.layout.touchTarget },
              })}
            >
              {label}
            </MenuItem>
          ))}
        </Menu>
      </ListItem>
    );
    return isRoot ? <SidebarExpansionContext value={expansion}>{tree}</SidebarExpansionContext> : tree;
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
