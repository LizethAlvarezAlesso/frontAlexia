import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider, type RouteObject } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Role } from '@features/auth';
import type * as ModulesFeature from '@features/modules';
import type { NavigationEntry } from '@features/modules';
import { ModuleErrorFallback } from '@layouts/AdminLayout';
import { SidebarNavItem } from '@layouts/AdminLayout/components/SidebarNavItem';
import type { NavigationItem } from '@layouts/AdminLayout/types/navigation.types';
import type { AppRouteHandle } from '@shared/lib';
import { NotificationsProvider } from '@shared/ui';
import { AdminShell } from '../router/AdminShell';
import { ThemePreferencesProvider } from '../theme';

/** El backend entrega el menú ya filtrado por permisos; aquí se fija uno por prueba. */
const menu = vi.hoisted(() => ({ current: [] as NavigationEntry[] }));
vi.mock('@features/modules', async (importOriginal) => {
  const original = await importOriginal<typeof ModulesFeature>();
  const { useQuery } = await import('@tanstack/react-query');
  return {
    ...original,
    useNavigation: () => useQuery({ queryKey: ['test-menu', menu.current], queryFn: () => menu.current }),
  };
});

const DESKTOP = 1440;
const MOBILE = 375;

/** jsdom no implementa matchMedia: se evalúa solo min-width, que es lo que usa el layout. */
function setViewport(width: number) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: width >= Number(/min-width:\s*([\d.]+)px/.exec(query)?.[1] ?? Infinity),
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    addListener: () => undefined,
    removeListener: () => undefined,
  }));
}

function Broken(): never {
  throw new Error('detalle técnico');
}

const pages: RouteObject[] = [
  { path: 'dashboard', element: <h1>Página inicio</h1>, handle: { title: 'Inicio' } satisfies AppRouteHandle },
  { path: 'clients', element: <h1>Página clientes</h1>, handle: { title: 'Clientes' } satisfies AppRouteHandle },
  {
    path: 'admin/users',
    element: <h1>Página usuarios</h1>,
    handle: { title: 'Usuarios', permissions: ['users:read'] } satisfies AppRouteHandle,
  },
  { path: 'rota', element: <Broken />, handle: { title: 'Rota' } satisfies AppRouteHandle },
];

/** Id numérico estable por código, como los que asigna la base. */
const ids = new Map<string, number>();
const idOf = (code: string) => ids.get(code) ?? ids.set(code, ids.size + 1).get(code) ?? 0;

const page = (code: string, name: string, parentCode: string | null = null): NavigationEntry => ({
  id: idOf(code),
  parentId: parentCode === null ? null : idOf(parentCode),
  code,
  name,
  type: 'PAGE',
  route: `/${code.replaceAll('.', '/')}`,
  icon: null,
});
const VIEWER_MENU = [page('dashboard', 'Inicio'), page('applications', 'Aplicaciones'), page('clients', 'Clientes')];
const MENUS: Record<Role, NavigationEntry[]> = {
  viewer: VIEWER_MENU,
  editor: VIEWER_MENU,
  admin: [
    ...VIEWER_MENU,
    { id: idOf('admin'), parentId: null, code: 'admin', name: 'Administración', type: 'GROUP', route: null, icon: null },
    page('admin.users', 'Usuarios', 'admin'),
    page('admin.modules', 'Módulos', 'admin'),
  ],
};

async function renderLayout({ role = 'admin', path = '/dashboard' }: { role?: Role; path?: string } = {}) {
  menu.current = MENUS[role];
  localStorage.setItem(
    'alexia.mock.session',
    JSON.stringify({ id: '1', name: 'Ana Ruiz', email: 'ana@ejemplo.com', role, emailVerified: true }),
  );
  const router = createMemoryRouter(
    [{ element: <AdminShell />, children: [{ errorElement: <ModuleErrorFallback />, children: pages }] }],
    { initialEntries: [path] },
  );
  render(
    <ThemePreferencesProvider>
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
        <NotificationsProvider>
          <RouterProvider router={router} />
        </NotificationsProvider>
      </QueryClientProvider>
    </ThemePreferencesProvider>,
  );
  await screen.findByRole('button', { name: 'Cuenta de Ana Ruiz' }, { timeout: 3000 });
  // El menú llega del backend después de la sesión.
  if (window.matchMedia('(min-width: 600px)').matches) {
    await within(getNav()).findByRole('link', { name: 'Inicio' }, { timeout: 3000 });
  }
  return { user: userEvent.setup(), router };
}

const getNav = () => screen.getByRole('navigation', { name: 'Navegación principal' });

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  setViewport(DESKTOP);
  vi.stubGlobal('scrollTo', () => undefined);
  Element.prototype.scrollIntoView = () => undefined;
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('AdminLayout', () => {
  it('muestra solo los módulos que entrega el backend', async () => {
    await renderLayout({ role: 'viewer' });
    const nav = within(getNav());
    expect(nav.getByRole('link', { name: 'Inicio' })).toHaveAttribute('aria-current', 'page');
    expect(nav.getByRole('link', { name: 'Aplicaciones' })).toBeInTheDocument();
    expect(nav.queryByText('Usuarios')).not.toBeInTheDocument();
    expect(nav.queryByText('Administración')).not.toBeInTheDocument();
  });

  it('cada módulo padre es un acordeón con sus pantallas, en la ruta del catálogo', async () => {
    const { user } = await renderLayout();
    const nav = within(getNav());
    const admin = nav.getByRole('button', { name: 'Administración' });
    expect(admin).toHaveAttribute('aria-expanded', 'false');
    expect(nav.queryByRole('link', { name: 'Usuarios' })).not.toBeInTheDocument();
    await user.click(admin);
    expect(admin).toHaveAttribute('aria-expanded', 'true');
    const users = nav.getByRole('link', { name: 'Usuarios' });
    expect(users).toHaveAttribute('href', '/admin/users');
    expect(document.getElementById(admin.getAttribute('aria-controls') ?? '')).toContainElement(users);
    expect(nav.getByRole('link', { name: 'Módulos' })).toHaveAttribute('href', '/admin/modules');
  });

  it('bloquea una ruta abierta por URL sin el permiso necesario', async () => {
    await renderLayout({ role: 'viewer', path: '/admin/users' });
    expect(screen.getByText('No tienes acceso a esta sección')).toBeInTheDocument();
    expect(screen.queryByText('Página usuarios')).not.toBeInTheDocument();
  });

  it('conserva el menú al navegar, lleva el foco al contenido y actualiza título y migas', async () => {
    const { user } = await renderLayout();
    const nav = getNav();
    await user.click(within(nav).getByRole('button', { name: 'Administración' }));
    await user.click(within(nav).getByRole('link', { name: 'Usuarios' }));
    expect(await screen.findByText('Página usuarios')).toBeInTheDocument();
    expect(getNav()).toBe(nav);
    expect(screen.getByRole('main')).toHaveFocus();
    expect(document.title).toBe('Usuarios | Alexia');
    const trail = within(screen.getByRole('navigation', { name: 'Ruta de navegación' }));
    expect(trail.getByRole('link', { name: 'Inicio' })).toBeInTheDocument();
    expect(trail.getByText('Usuarios')).toHaveAttribute('aria-current', 'page');
  });

  it('si una página falla, el menú sigue disponible y no se muestra el detalle técnico', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    await renderLayout({ path: '/rota' });
    expect(screen.getByRole('button', { name: 'Recargar página' })).toBeInTheDocument();
    expect(screen.queryByText(/detalle técnico/)).not.toBeInTheDocument();
    expect(getNav()).toBeInTheDocument();
    vi.restoreAllMocks();
  });

  it('recuerda el menú contraído sin guardar nada más', async () => {
    const { user } = await renderLayout();
    const stored = Object.keys(localStorage);
    await user.click(screen.getByRole('button', { name: 'Contraer menú' }));
    expect(screen.getByRole('button', { name: 'Expandir menú' })).toHaveAttribute('aria-expanded', 'false');
    expect(localStorage.getItem('alexia.sidebar.collapsed')).toBe('true');
    expect(Object.keys(localStorage)).toHaveLength(stored.length + 1);
    // Contraído, los enlaces conservan su nombre accesible y los módulos padre abren un menú.
    expect(within(getNav()).getByRole('link', { name: 'Inicio' })).toBeInTheDocument();
    expect(within(getNav()).getByRole('button', { name: 'Administración' })).toHaveAttribute('aria-haspopup', 'menu');
  });

  it('abre los ancestros de la ruta activa y respeta que el usuario los cierre', async () => {
    const { user, router } = await renderLayout({ path: '/admin/users' });
    const nav = within(getNav());
    const admin = nav.getByRole('button', { name: 'Administración' });
    expect(admin).toHaveAttribute('aria-expanded', 'true');
    expect(nav.getByRole('link', { name: 'Usuarios' })).toHaveAttribute('aria-current', 'page');
    await user.click(admin);
    // Cerrado a mano, sigue cerrado y señala que contiene la página actual.
    expect(admin).toHaveAttribute('aria-expanded', 'false');
    expect(admin).toHaveClass('Mui-selected');
    await act(() => router.navigate('/dashboard'));
    await act(() => router.navigate('/admin/users'));
    expect(nav.getByRole('button', { name: 'Administración' })).toHaveAttribute('aria-expanded', 'true');
  });

  it('en móvil el menú se abre como panel y se cierra al navegar', async () => {
    setViewport(MOBILE);
    const { user, router } = await renderLayout();
    expect(screen.queryByRole('navigation', { name: 'Navegación principal' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Expandir menú' }));
    await user.click(within(getNav()).getByRole('link', { name: 'Clientes' }));
    await waitFor(() =>
      expect(screen.queryByRole('navigation', { name: 'Navegación principal' })).not.toBeInTheDocument(),
    );
    expect(router.state.location.pathname).toBe('/clients');
  });
});

describe('Buscador global', () => {
  it('se abre con Ctrl+K, ignora acentos y navega con el teclado', async () => {
    const { user, router } = await renderLayout();
    await user.keyboard('{Control>}k{/Control}');
    const input = await screen.findByRole('combobox', { name: 'Buscar páginas y acciones' });
    expect(input).toHaveFocus();

    await user.type(input, 'usuários');
    const option = screen.getByRole('option', { name: /Usuarios/ });
    expect(screen.getAllByRole('option')).toHaveLength(1);
    expect(input).toHaveAttribute('aria-activedescendant', option.id);

    await user.keyboard('{Enter}');
    await waitFor(() => expect(router.state.location.pathname).toBe('/admin/users'));
    await waitFor(() => expect(screen.queryByRole('combobox')).not.toBeInTheDocument());
  });

  it('las flechas recorren los resultados de forma circular', async () => {
    const { user } = await renderLayout();
    await user.keyboard('{Control>}k{/Control}');
    await screen.findByRole('combobox');
    await user.keyboard('{ArrowUp}');
    expect(screen.getByRole('option', { name: 'Cerrar sesión' })).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('option', { name: /Inicio/ })).toHaveAttribute('aria-selected', 'true');
  });

  it('no ofrece páginas sin permiso', async () => {
    const { user } = await renderLayout({ role: 'viewer' });
    await user.keyboard('{Control>}k{/Control}');
    await user.type(await screen.findByRole('combobox'), 'usuarios');
    expect(screen.queryAllByRole('option')).toHaveLength(0);
    expect(screen.getByText('No hay resultados para «usuarios»')).toBeInTheDocument();
  });
});

describe('Submenús', () => {
  const item: NavigationItem = {
    id: 'access',
    label: 'Accesos',
    icon: null,
    children: [
      { id: 'a', label: 'Equipos', icon: null, path: '/teams' },
      { id: 'b', label: 'Avanzado', icon: null, children: [{ id: 'c', label: 'Claves', icon: null, path: '/keys' }] },
      { id: 'd', label: 'Reportes', icon: null, path: '/reports', children: [{ id: 'e', label: 'Mensual', icon: null, path: '/reports/monthly' }] },
    ],
  };
  const renderItem = (isCollapsed: boolean, path = '/') => {
    const router = createMemoryRouter([{ path: '*', element: <SidebarNavItem item={item} isCollapsed={isCollapsed} /> }], {
      initialEntries: [path],
    });
    render(
      <ThemePreferencesProvider>
        <RouterProvider router={router} />
      </ThemePreferencesProvider>,
    );
    return { user: userEvent.setup(), router };
  };

  it('expandido, abre varios niveles', async () => {
    const { user } = renderItem(false);
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Accesos' }));
    await user.click(screen.getByRole('button', { name: 'Avanzado' }));
    expect(screen.getByRole('link', { name: 'Claves' })).toBeInTheDocument();
  });

  it('se abre solo si contiene la página actual', () => {
    renderItem(false, '/keys');
    expect(screen.getByRole('button', { name: 'Accesos' })).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('link', { name: 'Claves' })).toHaveAttribute('aria-current', 'page');
  });

  it('al abrir un submenú se cierra el de su mismo nivel; un segundo clic lo cierra', async () => {
    const { user } = renderItem(false);
    await user.click(screen.getByRole('button', { name: 'Accesos' }));
    await user.click(screen.getByRole('button', { name: 'Avanzado' }));
    await user.click(screen.getByRole('button', { name: 'Mostrar submódulos de Reportes' }));
    expect(screen.getByRole('button', { name: 'Avanzado' })).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByRole('link', { name: 'Mensual' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Ocultar submódulos de Reportes' }));
    await waitFor(() => expect(screen.queryByRole('link', { name: 'Mensual' })).not.toBeInTheDocument());
  });

  it('un padre con ruta propia navega y abre sus hijos con un control aparte', async () => {
    const { user, router } = renderItem(false);
    await user.click(screen.getByRole('button', { name: 'Accesos' }));
    await user.click(screen.getByRole('link', { name: 'Reportes' }));
    expect(router.state.location.pathname).toBe('/reports');
    expect(screen.getByRole('link', { name: 'Reportes' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: 'Mostrar submódulos de Reportes' })).toHaveAttribute('aria-expanded', 'false');
  });

  it('contraído, ofrece las páginas en un menú flotante', async () => {
    const { user, router } = renderItem(true);
    await user.click(screen.getByRole('button', { name: 'Accesos' }));
    await user.click(within(screen.getByRole('menu', { name: 'Accesos' })).getByRole('menuitem', { name: 'Claves' }));
    expect(router.state.location.pathname).toBe('/keys');
  });
});
