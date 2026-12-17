import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import { createMemoryRouter, RouterProvider, type RouteObject } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isAppRouteHandle } from '@shared/lib';
import { NotificationsProvider } from '@shared/ui';
import { appRoutes } from '../router/routes';
import { ThemePreferencesProvider } from '../theme';

const flatten = (routes: RouteObject[]): RouteObject[] =>
  routes.flatMap((route) => [route, ...flatten(route.children ?? [])]);

function renderApp(path: string, hasSession = true) {
  if (hasSession) {
    localStorage.setItem(
      'alexia.mock.session',
      JSON.stringify({ id: '1', name: 'Ana Ruiz', email: 'ana@ejemplo.com', role: 'admin', emailVerified: true }),
    );
  }
  const router = createMemoryRouter(appRoutes, { initialEntries: [path] });
  render(
    <ThemePreferencesProvider>
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
        <NotificationsProvider>
          <RouterProvider router={router} />
        </NotificationsProvider>
      </QueryClientProvider>
    </ThemePreferencesProvider>,
  );
  return router;
}

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  vi.stubGlobal('scrollTo', () => undefined);
  vi.stubGlobal('matchMedia', (media: string) => ({
    matches: true,
    media,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    addListener: () => undefined,
    removeListener: () => undefined,
  }));
});
afterEach(() => vi.unstubAllGlobals());

describe('Rutas', () => {
  // El catálogo del backend decide el menú; cada pantalla programada vive en la ruta de su módulo
  // (`admin.users` → /admin/users) y exige el mismo permiso que el backend.
  it.each([
    { path: '/admin/users', permissions: ['users:read'] },
    { path: '/admin/modules', permissions: ['modules:read'] },
    { path: '/admin/roles', permissions: ['roles:read'] },
    { path: '/admin/permissions', permissions: ['permissions:read'] },
  ])(
    'la pantalla $path tiene ruta y exige sus permisos',
    ({ path, permissions }) => {
      const route = flatten(appRoutes).find((candidate) => `/${candidate.path}` === path);
      expect(route, `no hay una ruta para ${path}`).toBeDefined();
      const handle: unknown = route?.handle;
      expect(isAppRouteHandle(handle) && handle.permissions).toEqual(permissions);
    },
  );

  it('la ruta anterior /clientes lleva a /clients', async () => {
    const router = renderApp('/clientes');
    await waitFor(() => expect(router.state.location.pathname).toBe('/clients'), { timeout: 3000 });
    expect(await screen.findByRole('heading', { name: 'Clientes' }, { timeout: 5000 })).toBeInTheDocument();
  });

  it('sin sesión, lleva al login y recuerda el destino', async () => {
    const router = renderApp('/admin/users', false);
    await waitFor(() => expect(router.state.location.pathname).toBe('/auth/login'), { timeout: 3000 });
    expect(router.state.location.search).toBe('?redirect=%2Fadmin%2Fusers');
  });

  it('un módulo del catálogo sin pantalla avisa que está en construcción', async () => {
    renderApp('/admin/audit');
    expect(await screen.findByText('Pantalla en construcción', undefined, { timeout: 5000 })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Auditoría' })).toBeInTheDocument();
  });

  it('la ruta anterior /users lleva a /admin/users', async () => {
    const router = renderApp('/users');
    await waitFor(() => expect(router.state.location.pathname).toBe('/admin/users'), { timeout: 3000 });
  });
});
