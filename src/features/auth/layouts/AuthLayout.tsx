import { Suspense } from 'react';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import { Outlet, useLocation } from 'react-router';
import { AlexiaLogo } from '@shared/ui';
import { AuthBrandPanel } from '../components/AuthBrandPanel';
import { AuthTransition } from '../components/AuthTransition';
import { AUTH_ROUTE_ORDER, AUTH_ROUTES, type BrandVariant } from '../constants';

function AuthPageFallback() {
  return (
    <Box sx={{ display: 'grid', placeItems: 'center', minHeight: 320 }}>
      <CircularProgress aria-label="Cargando" size={28} />
    </Box>
  );
}

/**
 * Layout compartido de autenticación (Mobile First):
 * - xs (<600): una columna, cabecera compacta con logo, fondo claro.
 * - sm (600–899): banda de marca simplificada arriba y formulario centrado (máx. 440 px).
 * - md (900–1199): dos paneles 40 / 60.
 * - lg (≥1200): dos paneles 45 / 55.
 * La clase "light" fuerza el esquema claro en este subárbol aunque la app esté en modo oscuro.
 */
export function AuthLayout() {
  const { pathname } = useLocation();
  const brandVariant: BrandVariant = pathname.startsWith(AUTH_ROUTES.register) ? 'register' : 'login';
  const order = Math.max(0, AUTH_ROUTE_ORDER.indexOf(pathname));

  return (
    <Box
      className="light"
      sx={{
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: { xs: 'column', md: 'row' },
        bgcolor: 'background.paper',
        color: 'text.primary',
        colorScheme: 'light',
        overflowX: 'clip',
      }}
    >
      <Box
        sx={{
          display: { xs: 'none', md: 'block' },
          flex: { md: '0 0 40%', lg: '0 0 45%' },
          position: 'sticky',
          top: 0,
          alignSelf: 'flex-start',
          height: '100dvh',
        }}
      >
        <AuthBrandPanel variant={brandVariant} />
      </Box>

      <Box sx={{ display: { xs: 'none', sm: 'block', md: 'none' } }}>
        <AuthBrandPanel variant={brandVariant} compact />
      </Box>

      {/* Sin relleno propio: el logotipo ya reserva su área de protección. */}
      <Box component="header" sx={{ display: { xs: 'flex', sm: 'none' } }}>
        <AlexiaLogo size="sm" />
      </Box>

      <Box
        component="main"
        sx={{
          flex: 1,
          minWidth: 0,
          display: 'flex',
          justifyContent: 'center',
          alignItems: { xs: 'flex-start', md: 'center' },
          px: { xs: 'clamp(16px, 6vw, 24px)', sm: 4, md: 6 },
          py: { xs: 4, sm: 6, md: 8 },
        }}
      >
        <Box
          sx={(theme) => ({
            width: '100%',
            maxWidth: { xs: '100%', sm: theme.alexia.layout.authFormMaxWidthTablet, md: theme.alexia.layout.authFormMaxWidth },
          })}
        >
          <AuthTransition transitionKey={pathname} order={order}>
            <Suspense fallback={<AuthPageFallback />}>
              <Outlet />
            </Suspense>
          </AuthTransition>
        </Box>
      </Box>
    </Box>
  );
}
