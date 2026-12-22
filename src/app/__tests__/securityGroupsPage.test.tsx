import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NotificationsProvider } from '@shared/ui';
import { appRoutes } from '../router/routes';
import { ThemePreferencesProvider } from '../theme';

/** Los grupos no se simulan en modo mock: aquí se reemplaza su origen de datos. */
const api = vi.hoisted(() => ({
  list: vi.fn(),
  get: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  members: vi.fn(),
  addMember: vi.fn(),
  removeMember: vi.fn(),
  createMemberAccount: vi.fn(),
  searchUsers: vi.fn(),
  admins: vi.fn(),
  setAdmin: vi.fn(),
  removeAdmin: vi.fn(),
  catalog: vi.fn(),
  catalogOptions: vi.fn(),
  setCatalog: vi.fn(),
  memberAccess: vi.fn(),
  memberPermissions: vi.fn(),
  setMemberRoles: vi.fn(),
  setMemberException: vi.fn(),
  removeMemberException: vi.fn(),
}));
vi.mock('@features/security-groups/api/securityGroups.api', () => ({ securityGroupsApi: api }));

const capabilities = { canManage: true, canDelegate: true, canAdminister: true, canSetDeny: true };
const GROUP = {
  id: 7,
  code: 'finanzas',
  name: 'Finanzas',
  description: null,
  isActive: true,
  memberCount: 1,
  adminCount: 0,
  createdAt: '2026-12-01T10:00:00.000Z',
  updatedAt: '2026-12-01T10:00:00.000Z',
  administeredByMe: false,
  capabilities,
};
const MEMBER = {
  userId: 21,
  displayName: 'Carla Benítez',
  username: 'cbenitez',
  email: 'carla@ejemplo.com',
  status: 'ACTIVE',
  addedAt: '2026-12-02T10:00:00.000Z',
  roleIds: [],
};

const PERMISSION = {
  id: 101,
  code: 'contabilidad.polizas.read',
  name: 'Consultar pólizas',
  moduleCode: 'contabilidad.polizas',
  moduleName: 'Pólizas',
  modulePath: [{ code: 'contabilidad.polizas', name: 'Pólizas' }],
};
const CATALOG = {
  roles: [{ id: 5, code: 'consulta', name: 'Consulta', isActive: true, isCustom: false, permissionIds: [101] }],
  permissions: [PERMISSION],
};

function renderAt(path: string) {
  localStorage.setItem(
    'alexia.mock.session',
    JSON.stringify({ id: '1', name: 'Ana Ruiz', email: 'ana@ejemplo.com', role: 'admin', emailVerified: true }),
  );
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
  return { user: userEvent.setup(), router };
}

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
  vi.stubGlobal('scrollTo', () => undefined);
  vi.stubGlobal('matchMedia', (media: string) => ({
    matches: true,
    media,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    addListener: () => undefined,
    removeListener: () => undefined,
  }));
  api.list.mockResolvedValue({ items: [GROUP], total: 1 });
  api.get.mockResolvedValue(GROUP);
  api.create.mockResolvedValue({ ...GROUP, id: 8, code: 'ventas', name: 'Ventas', memberCount: 0 });
  api.members.mockResolvedValue({ items: [MEMBER], total: 1 });
  api.admins.mockResolvedValue({ items: [], total: 0 });
  api.searchUsers.mockResolvedValue([{ id: 30, name: 'Diego Cárdenas', email: 'diego@ejemplo.com', username: 'dcardenas' }]);
  api.addMember.mockResolvedValue(undefined);
  api.removeMember.mockResolvedValue(undefined);
  api.createMemberAccount.mockResolvedValue({ userId: 40 });
  api.setAdmin.mockResolvedValue(undefined);
  api.catalog.mockResolvedValue(CATALOG);
  api.catalogOptions.mockResolvedValue({
    roles: [
      { id: 5, code: 'consulta', name: 'Consulta', isActive: true, permissionIds: [101] },
      { id: 6, code: 'editor', name: 'Editor', isActive: true, permissionIds: [101] },
    ],
    permissions: [PERMISSION],
  });
  api.setCatalog.mockResolvedValue(undefined);
  api.memberAccess.mockResolvedValue({ member: MEMBER, roles: [], exceptions: [] });
  api.memberPermissions.mockResolvedValue([
    { permissionId: 101, effective: false, roleIds: [], exception: null, grantedOutsideGroup: false, blockedOutsideGroup: false },
  ]);
  api.setMemberRoles.mockResolvedValue(undefined);
  api.setMemberException.mockResolvedValue(undefined);
});

describe('Grupos de seguridad', () => {
  it('crea un grupo y abre sus integrantes', async () => {
    const { user, router } = renderAt('/admin/security-groups');
    expect(await screen.findByRole('table', { name: 'Grupos de seguridad' }, { timeout: 8000 })).toBeInTheDocument();
    expect(await screen.findByText('Finanzas')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Nuevo grupo de seguridad' }));
    const dialog = await screen.findByRole('dialog');
    await user.type(within(dialog).getByLabelText(/^Nombre/), 'Ventas');
    await user.click(within(dialog).getByRole('button', { name: 'Crear grupo' }));

    await waitFor(() => expect(api.create).toHaveBeenCalledWith({ code: 'ventas', name: 'Ventas', description: null }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/admin/security-groups/8'));
    expect(router.state.location.search).toBe('?tab=members');
  });

  it('agrega y retira integrantes', async () => {
    const { user } = renderAt('/admin/security-groups/7?tab=members');
    const table = await screen.findByRole('table', { name: 'Integrantes de Finanzas' }, { timeout: 8000 });
    expect(await within(table).findByText('Carla Benítez')).toBeInTheDocument();

    // TI tiene dos formas de sumar personas: el «+» abre un menú.
    await user.click(screen.getByRole('button', { name: 'Agregar integrante' }));
    await user.click(await screen.findByRole('menuitem', { name: 'Agregar integrante' }));
    const dialog = await screen.findByRole('dialog', { name: 'Agregar integrante' });
    await user.type(within(dialog).getByRole('textbox'), 'Diego');
    await user.click(await within(dialog).findByRole('button', { name: /Diego Cárdenas/ }));
    expect(within(dialog).getByText('1 persona seleccionada')).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Agregar' }));
    await waitFor(() => expect(api.addMember).toHaveBeenCalledWith(7, 30));
    expect(await screen.findByText('Integrante agregado')).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

    await user.click(within(table).getByRole('button', { name: 'Acciones de Carla Benítez' }));
    await user.click(screen.getByRole('menuitem', { name: 'Retirar del grupo' }));
    const confirm = await screen.findByRole('dialog', { name: 'Retirar del grupo' });
    await user.click(within(confirm).getByRole('button', { name: 'Retirar' }));
    await waitFor(() => expect(api.removeMember).toHaveBeenCalledWith(7, 21));
  });

  it('designa a un integrante como administrador delegado', async () => {
    const { user } = renderAt('/admin/security-groups/7?tab=admins');
    await user.click(await screen.findByRole('button', { name: 'Delegar administración' }, { timeout: 8000 }));
    const dialog = await screen.findByRole('dialog', { name: 'Delegar administración' });
    await user.click(await within(dialog).findByRole('combobox', { name: /Integrante/ }));
    await user.click(await screen.findByRole('option', { name: /Carla Benítez/ }));
    await user.click(within(dialog).getByRole('button', { name: 'Delegar administración' }));
    await waitFor(() => expect(api.setAdmin).toHaveBeenCalledWith(7, 21, null));
  });

  it('un delegado crea cuentas nuevas en su grupo, pero no agrega personas existentes', async () => {
    api.get.mockResolvedValue({
      ...GROUP,
      administeredByMe: true,
      capabilities: { canManage: false, canDelegate: false, canAdminister: true, canSetDeny: false },
    });
    const { user } = renderAt('/admin/security-groups/7?tab=members');
    expect(await screen.findByRole('table', { name: 'Integrantes de Finanzas' }, { timeout: 8000 })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Agregar integrante' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Nueva persona' }));
    const drawer = await screen.findByRole('dialog', { name: 'Nueva persona' });
    await user.type(within(drawer).getByRole('textbox', { name: /^Nombre\s*\*?$/ }), 'Donovan');
    await user.type(within(drawer).getByRole('textbox', { name: /Apellidos/ }), 'Ríos');
    await user.type(within(drawer).getByRole('textbox', { name: /Correo/ }), 'Donovan@Ejemplo.com');
    await user.type(within(drawer).getByRole('textbox', { name: /Nombre de usuario/ }), 'drios');
    await user.type(within(drawer).getByLabelText(/Contraseña temporal/), 'Temporal-2026!');
    await user.click(within(drawer).getByRole('button', { name: 'Crear cuenta' }));
    await waitFor(() =>
      expect(api.createMemberAccount).toHaveBeenCalledWith(7, {
        firstName: 'Donovan',
        lastName: 'Ríos',
        email: 'donovan@ejemplo.com',
        username: 'drios',
        temporaryPassword: 'Temporal-2026!',
      }),
    );
    expect(await screen.findByText('Cuenta creada e incorporada al grupo')).toBeInTheDocument();
  });

  it('un delegado retira integrantes, pero no a quien administra el grupo', async () => {
    api.get.mockResolvedValue({
      ...GROUP,
      administeredByMe: true,
      capabilities: { canManage: false, canDelegate: false, canAdminister: true, canSetDeny: false },
    });
    const OTHER_ADMIN = { ...MEMBER, userId: 22, displayName: 'Diana Luna', email: 'diana@ejemplo.com' };
    api.members.mockResolvedValue({ items: [MEMBER, OTHER_ADMIN], total: 2 });
    api.admins.mockResolvedValue({
      items: [{ ...OTHER_ADMIN, validFrom: '2026-12-02T10:00:00.000Z', validUntil: null }],
      total: 1,
    });
    const { user } = renderAt('/admin/security-groups/7?tab=members');
    const table = await screen.findByRole('table', { name: 'Integrantes de Finanzas' }, { timeout: 8000 });
    await user.click(await within(table).findByRole('button', { name: 'Acciones de Diana Luna' }));
    expect(await screen.findByRole('menuitem', { name: 'Administrar acceso' })).toBeInTheDocument();
    expect(screen.queryByRole('menuitem', { name: 'Retirar del grupo' })).not.toBeInTheDocument();
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());

    await user.click(within(table).getByRole('button', { name: 'Acciones de Carla Benítez' }));
    await user.click(await screen.findByRole('menuitem', { name: 'Retirar del grupo' }));
    await user.click(await screen.findByRole('button', { name: 'Retirar' }));
    await waitFor(() => expect(api.removeMember).toHaveBeenCalledWith(7, 21));
  });

  it('TI amplía el catálogo del grupo', async () => {
    const { user } = renderAt('/admin/security-groups/7?tab=permissions');
    const rolesTab = await screen.findByRole('tab', { name: 'Roles autorizados (1)' }, { timeout: 8000 });
    // Consulta: casillas sin habilitar hasta entrar en edición.
    await user.click(rolesTab);
    expect(screen.getByRole('checkbox', { name: 'Roles › Editor' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Editar catálogo' }));
    expect(screen.getByText('Modo edición')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Guardar catálogo' })).toBeDisabled();
    await user.click(screen.getByRole('checkbox', { name: 'Roles › Editor' }));
    // El borrador sobrevive al cambio de pestaña.
    await user.click(screen.getByRole('tab', { name: 'Permisos autorizados (1)' }));
    // En pantallas pequeñas cada módulo es un acordeón.
    await user.click(screen.getByRole('button', { name: /Pólizas/ }));
    expect(screen.getByRole('checkbox', { name: 'Pólizas › Consultar pólizas' })).toBeChecked();
    await user.click(screen.getByRole('tab', { name: 'Roles autorizados (2)' }));
    expect(screen.getByText('1 cambio sin guardar')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Guardar catálogo' }));
    const dialog = await screen.findByRole('dialog', { name: 'Confirmar cambios del catálogo' });
    expect(within(dialog).getByText('Se autorizan 1 elemento.')).toBeInTheDocument();
    expect(api.setCatalog).not.toHaveBeenCalled();
    await user.click(within(dialog).getByRole('button', { name: 'Guardar catálogo' }));
    await waitFor(() => expect(api.setCatalog).toHaveBeenCalledWith(7, { roleIds: [5, 6], permissionIds: [101] }));
  });

  it('advierte las consecuencias al retirar un permiso del catálogo', async () => {
    const { user } = renderAt('/admin/security-groups/7?tab=permissions');
    await user.click(await screen.findByRole('button', { name: 'Editar catálogo' }, { timeout: 8000 }));
    await user.click(screen.getByRole('button', { name: /Pólizas/ }));
    await user.click(screen.getByRole('checkbox', { name: 'Pólizas › Consultar pólizas' }));
    expect(screen.getByRole('tab', { name: 'Permisos autorizados (0)' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Guardar catálogo' }));
    const dialog = await screen.findByRole('dialog', { name: 'Confirmar cambios del catálogo' });
    expect(within(dialog).getByText('Se retiran 1 elemento.')).toBeInTheDocument();
    expect(within(dialog).getByText(/también sale de los roles personalizados/)).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Cancelar' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    // Cancelar con cambios pide confirmación y restaura lo guardado.
    await user.click(screen.getByRole('button', { name: 'Cancelar' }));
    await user.click(await screen.findByRole('button', { name: 'Descartar cambios' }));
    expect(await screen.findByRole('button', { name: 'Editar catálogo' })).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'Pólizas › Consultar pólizas' })).toBeChecked();
    expect(api.setCatalog).not.toHaveBeenCalled();
  });

  it('asigna roles y una excepción a un integrante', async () => {
    const { user } = renderAt('/admin/security-groups/7?tab=members');
    const table = await screen.findByRole('table', { name: 'Integrantes de Finanzas' }, { timeout: 8000 });
    await user.click(await within(table).findByRole('button', { name: 'Acciones de Carla Benítez' }));
    await user.click(screen.getByRole('menuitem', { name: 'Administrar acceso' }));
    const dialog = await screen.findByRole('dialog', { name: 'Acceso de Carla Benítez en Finanzas' });

    await user.click(await within(dialog).findByRole('checkbox', { name: 'Consulta' }));
    await user.click(within(dialog).getByRole('button', { name: 'Guardar roles' }));
    await waitFor(() => expect(api.setMemberRoles).toHaveBeenCalledWith(7, 21, [5]));

    expect(within(dialog).getByText('No lo tiene')).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Agregar excepción' }));
    const exception = await screen.findByRole('dialog', { name: 'Excepción: Consultar pólizas' });
    await user.type(within(exception).getByLabelText(/^Motivo/), 'Cierre mensual');
    await user.click(within(exception).getByRole('button', { name: 'Guardar excepción' }));
    await waitFor(() =>
      expect(api.setMemberException).toHaveBeenCalledWith(7, 21, 101, { effect: 'ALLOW', reason: 'Cierre mensual', validUntil: null }),
    );
  });

  it('navega entre secciones con las tarjetas, sin pestañas', async () => {
    const { user } = renderAt('/admin/security-groups/7');
    expect(await screen.findByRole('heading', { level: 1, name: 'Finanzas' }, { timeout: 8000 })).toBeInTheDocument();
    expect(screen.getAllByText('finanzas').length).toBeGreaterThan(0);
    expect(screen.getByRole('heading', { name: 'Información del grupo' })).toBeInTheDocument();
    expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
    const nav = screen.getByRole('navigation', { name: 'Secciones del grupo' });

    await user.click(within(nav).getByRole('button', { name: /Consultar integrantes/ }));
    expect(await screen.findByRole('table', { name: 'Integrantes de Finanzas' })).toBeInTheDocument();
    const active = within(nav).getByRole('button', { name: /Volver a la información general/ });
    expect(active).toHaveAttribute('aria-current', 'true');

    // La tarjeta activa regresa a la información general.
    await user.click(active);
    expect(await screen.findByRole('heading', { name: 'Información del grupo' })).toBeInTheDocument();
    expect(screen.queryByRole('table', { name: 'Integrantes de Finanzas' })).not.toBeInTheDocument();
  });

  it('marca a quien ya es integrante al buscar para agregar', async () => {
    api.searchUsers.mockResolvedValue([
      { id: 21, name: 'Carla Benítez', email: 'carla@ejemplo.com', username: 'cbenitez' },
      { id: 30, name: 'Diego Cárdenas', email: 'diego@ejemplo.com', username: 'dcardenas' },
    ]);
    const { user } = renderAt('/admin/security-groups/7?tab=members');
    await user.click(await screen.findByRole('button', { name: 'Agregar integrante' }, { timeout: 8000 }));
    await user.click(await screen.findByRole('menuitem', { name: 'Agregar integrante' }));
    const drawer = await screen.findByRole('dialog', { name: 'Agregar integrante' });
    await user.type(within(drawer).getByRole('textbox'), 'a');
    expect(await within(drawer).findByRole('button', { name: 'Carla Benítez, ya es integrante' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    expect(within(drawer).getByRole('button', { name: /Diego Cárdenas/ })).not.toHaveAttribute('aria-disabled');
  });
});
