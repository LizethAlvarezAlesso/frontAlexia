import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import Link from '@mui/material/Link';
import type { Theme } from '@mui/material/styles';
import { Link as RouterLink } from 'react-router';
import { AlexiaLogo, alexiaLogoFootprintHeight, TechBackdrop } from '@shared/ui';
import type { NavigationSection } from '../types/navigation.types';
import { SidebarExpansionContext, useSidebarExpansionState } from '../hooks/useSidebarExpansion';
import { SidebarNavGroup } from './SidebarNavGroup';

/**
 * Superficie oscura del menú en ambos modos, con el mismo fondo tecnológico de la bienvenida
 * (`palette.brandSurface` + `TechBackdrop`). La clase `dark` fija ese esquema para sus controles.
 * El color sólido se declara aparte: el texto nunca depende de que cargue el degradado.
 */
const surfaceStyles = (theme: Theme) => {
  const { sidebar, brandSurface } = (theme.vars ?? theme).palette;
  // Sin `position`: la columna es sticky y el panel móvil es fixed; ambos contienen el fondo.
  return {
    isolation: 'isolate',
    overflow: 'hidden',
    colorScheme: 'dark',
    color: sidebar.text,
    background: brandSurface.background,
    backgroundColor: sidebar.background,
    borderRight: `1px solid ${sidebar.divider}`,
  } as const;
};

/**
 * Ondas en la franja inferior y fondo a media intensidad: el menú es una superficie de trabajo y el
 * texto debe mantener contraste AA aun con los brillos que se desplazan.
 */
/**
 * Alto del área del logotipo: el completo (120 px, tamaño mínimo) con su área de protección. Es el
 * mismo plegado y desplegado para que el menú no salte al cambiar de estado.
 */
const LOGO_AREA_HEIGHT = alexiaLogoFootprintHeight();

const SIDEBAR_WAVE_AREA = { top: '78%', height: '16%' };

interface SidebarContentProps {
  sections: NavigationSection[];
  isCollapsed: boolean;
  onNavigate?: () => void;
}

function SidebarContent({ sections, isCollapsed, onNavigate }: SidebarContentProps) {
  // Un solo estado para todo el menú: al abrir un módulo se cierra el de su mismo nivel.
  const expansion = useSidebarExpansionState();
  return (
    <SidebarExpansionContext value={expansion}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          flexShrink: 0,
          height: LOGO_AREA_HEIGHT,
          // El logotipo completo trae su área de protección; el isotipo se alinea con los íconos.
          pl: isCollapsed ? 2.5 : 0,
        }}
      >
        <Link component={RouterLink} to="/dashboard" onClick={onNavigate} aria-label="Alexia, ir al inicio" sx={{ display: 'flex' }}>
          {isCollapsed ? <AlexiaLogo size={32} showWordmark={false} /> : <AlexiaLogo tone="onDark" size="sm" />}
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
    </SidebarExpansionContext>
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
          <TechBackdrop waveArea={SIDEBAR_WAVE_AREA} intensity="subtle" />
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
              (theme) => ({ borderTop: 0, borderBottom: 0, borderLeft: 0, width: theme.alexia.layout.sidebarWidth, maxWidth: 'calc(100vw - 56px)' }),
            ],
          },
        }}
      >
        <TechBackdrop waveArea={SIDEBAR_WAVE_AREA} intensity="subtle" />
        <SidebarContent sections={sections} isCollapsed={false} onNavigate={onCloseDrawer} />
      </Drawer>
    </>
  );
}
