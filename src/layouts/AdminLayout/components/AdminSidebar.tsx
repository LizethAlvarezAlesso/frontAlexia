import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import Link from '@mui/material/Link';
import type { Theme } from '@mui/material/styles';
import { Link as RouterLink } from 'react-router';
import { AlexiaLogo } from '@shared/ui';
import type { NavigationSection } from '../types/navigation.types';
import { SidebarNavGroup } from './SidebarNavGroup';

/** Identidad oscura del login. La clase `dark` fija ese esquema aunque la app esté en modo claro. */
const surfaceStyles = (theme: Theme) => ({
  colorScheme: 'dark',
  color: theme.alexia.onDarkText.primary,
  background: theme.alexia.gradients.sidebar,
});

interface SidebarContentProps {
  sections: NavigationSection[];
  isCollapsed: boolean;
  onNavigate?: () => void;
}

function SidebarContent({ sections, isCollapsed, onNavigate }: SidebarContentProps) {
  return (
    <>
      <Box
        sx={(theme) => ({
          display: 'flex',
          alignItems: 'center',
          flexShrink: 0,
          height: theme.alexia.layout.headerHeight,
          pl: 2.5,
        })}
      >
        <Link component={RouterLink} to="/dashboard" onClick={onNavigate} aria-label="Alexia, ir al inicio" sx={{ py: 0.75 }}>
          <AlexiaLogo tone="onDark" size={32} showWordmark={!isCollapsed} />
        </Link>
      </Box>
      <Box
        component="nav"
        aria-label="Navegación principal"
        sx={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr)',
          alignContent: 'start',
          gap: 1.5,
          flexGrow: 1,
          px: 1.5,
          pb: 2,
          overflowX: 'hidden',
          overflowY: 'auto',
          scrollbarWidth: 'none',
        }}
      >
        {sections.map((section) => (
          <SidebarNavGroup key={section.id} section={section} isCollapsed={isCollapsed} onNavigate={onNavigate} />
        ))}
      </Box>
    </>
  );
}

interface AdminSidebarProps {
  sections: NavigationSection[];
  /** Columna fija a la izquierda (desde sm). En móvil solo existe el panel superpuesto. */
  hasRail: boolean;
  isCollapsed: boolean;
  isDrawerOpen: boolean;
  onCloseDrawer: () => void;
}

export function AdminSidebar({ sections, hasRail, isCollapsed, isDrawerOpen, onCloseDrawer }: AdminSidebarProps) {
  return (
    <>
      {hasRail && (
        <Box
          className="dark"
          sx={[
            surfaceStyles,
            (theme) => ({
              position: 'sticky',
              top: 0,
              display: 'flex',
              flexDirection: 'column',
              flexShrink: 0,
              height: '100dvh',
              overflow: 'hidden',
              width: isCollapsed ? theme.alexia.layout.sidebarCollapsedWidth : theme.alexia.layout.sidebarWidth,
              transition: theme.transitions.create('width', {
                duration: theme.alexia.motion.duration.layout,
                easing: theme.alexia.motion.easing.out,
              }),
            }),
          ]}
        >
          <SidebarContent sections={sections} isCollapsed={isCollapsed} />
        </Box>
      )}
      <Drawer
        open={isDrawerOpen}
        onClose={onCloseDrawer}
        slotProps={{
          paper: {
            className: 'dark',
            'aria-label': 'Menú',
            sx: [
              surfaceStyles,
              (theme) => ({ border: 0, width: theme.alexia.layout.sidebarWidth, maxWidth: 'calc(100vw - 56px)' }),
            ],
          },
        }}
      >
        <SidebarContent sections={sections} isCollapsed={false} onNavigate={onCloseDrawer} />
      </Drawer>
    </>
  );
}
