import { Suspense, useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import Paper from '@mui/material/Paper';
import { Link as RouterLink, Outlet, ScrollRestoration, useLocation } from 'react-router';
import { AlexiaAssistant } from '@features/ai-assistant';
import { fadeInUp } from '@shared/theme';
import { ErrorState, PageSkeleton } from '@shared/ui';
import { AdminHeader } from './components/AdminHeader';
import { AdminSidebar } from './components/AdminSidebar';
import { CommandPalette } from './components/CommandPalette';
import { AppearanceDrawer } from './components/appearance/AppearanceDrawer';
import { useAdminLayout } from './hooks/useAdminLayout';
import { useCommands } from './hooks/useCommands';
import { useMenuSections } from './hooks/useMenuSections';
import { useRouteContext } from './hooks/useRouteContext';
import type { AppearanceSettings } from './types/appearance.types';

const MAIN_ID = 'contenido';
const APP_NAME = 'Alexia';

/**
 * Estructura persistente de la plataforma: menú, encabezado y contenido.
 * Al navegar solo se reemplaza el contenido; el layout nunca se desmonta.
 */
interface AdminLayoutProps {
  /** Modo y paleta: los inyecta la composición de la app (el layout no conoce el tema). */
  appearance: AppearanceSettings;
}

export function AdminLayout({ appearance }: AdminLayoutProps) {
  const { pathname } = useLocation();
  const { hasRail, isCollapsed, isDrawerOpen, isMenuExpanded, toggleMenu, closeDrawer } = useAdminLayout();
  const { title, breadcrumbs, isAllowed } = useRouteContext();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [arePreferencesOpen, setArePreferencesOpen] = useState(false);
  const mainRef = useRef<HTMLElement>(null);
  const previousPathname = useRef(pathname);

  const sections = useMenuSections();
  const openPreferences = () => setArePreferencesOpen(true);
  const commands = useCommands({ sections, appearance, onToggleMenu: toggleMenu, onOpenPreferences: openPreferences });

  useEffect(() => {
    document.title = title ? `${title} | ${APP_NAME}` : APP_NAME;
    return () => {
      document.title = APP_NAME;
    };
  }, [title]);

  // Al cambiar de página, el teclado y el lector de pantalla continúan en el contenido nuevo.
  useEffect(() => {
    if (previousPathname.current === pathname) return;
    previousPathname.current = pathname;
    mainRef.current?.focus({ preventScroll: true });
  }, [pathname]);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k') return;
      event.preventDefault();
      setIsSearchOpen((isOpen) => !isOpen);
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  return (
    <Box sx={{ display: 'flex', minHeight: '100dvh', bgcolor: 'background.default' }}>
      <Link
        href={`#${MAIN_ID}`}
        onClick={(event) => {
          event.preventDefault();
          mainRef.current?.focus();
        }}
        sx={(theme) => ({
          position: 'fixed',
          top: 12,
          left: 12,
          zIndex: 'tooltip',
          px: 2,
          py: 1.25,
          bgcolor: 'background.paper',
          boxShadow: theme.alexia.elevation.lg,
          transform: 'translateY(-200%)',
          '&:focus': { transform: 'none' },
        })}
      >
        Saltar al contenido
      </Link>

      <AdminSidebar
        sections={sections}
        hasRail={hasRail}
        isCollapsed={isCollapsed}
        isDrawerOpen={isDrawerOpen}
        onCloseDrawer={closeDrawer}
      />

      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        <AdminHeader
          breadcrumbs={breadcrumbs}
          isMenuExpanded={isMenuExpanded}
          onToggleMenu={toggleMenu}
          onOpenSearch={() => setIsSearchOpen(true)}
          onOpenPreferences={openPreferences}
          arePreferencesOpen={arePreferencesOpen}
        />
        <Box
          component="main"
          id={MAIN_ID}
          ref={mainRef}
          tabIndex={-1}
          sx={(theme) => ({
            maxWidth: theme.alexia.layout.contentMaxWidth,
            mx: 'auto',
            p: { xs: 2, sm: 3, lg: 4 },
            outline: 'none',
          })}
        >
          <Box
            key={pathname}
            sx={(theme) => ({
              '--alexia-enter-offset': `${theme.alexia.motion.distance.module}px`,
              animation: `${fadeInUp} ${theme.alexia.motion.duration.module}ms ${theme.alexia.motion.easing.out}`,
            })}
          >
            {isAllowed ? (
              <Suspense fallback={<PageSkeleton />}>
                <Outlet />
              </Suspense>
            ) : (
              <Paper>
                <ErrorState
                  kind="forbidden"
                  action={
                    <Button component={RouterLink} to="/dashboard" variant="outlined" color="inherit" sx={{ mt: 1 }}>
                      Volver al inicio
                    </Button>
                  }
                />
              </Paper>
            )}
          </Box>
        </Box>
      </Box>

      {/* Una sola instancia: la conversación sobrevive al cambiar de módulo. */}
      <AlexiaAssistant />
      <CommandPalette open={isSearchOpen} onClose={() => setIsSearchOpen(false)} commands={commands} />
      <AppearanceDrawer
        open={arePreferencesOpen}
        onClose={() => setArePreferencesOpen(false)}
        appearance={appearance}
      />
      <ScrollRestoration />
    </Box>
  );
}
