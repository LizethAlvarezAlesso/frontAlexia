import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NotificationsProvider } from '@shared/ui';
import { appRoutes } from '../router/routes';
import { ThemePreferencesProvider } from '../theme';

function renderUsers(path = '/admin/users', session: Record<string, unknown> = {}) {
  localStorage.setItem(
    'alexia.mock.session',
    JSON.stringify({ id: '1', name: 'Ana Ruiz', email: 'ana@ejemplo.com', role: 'admin', emailVerified: true, ...session }),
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

async function openFirstRowMenu(user: ReturnType<typeof userEvent.setup>) {
  const table = await screen.findByRole('table', { name: 'Usuarios de la organización' }, { timeout: 8000 });
  const [menu] = await within(table).findAllByRole('button', { name: /^Acciones de / }, { timeout: 5000 });
  if (!menu) throw new Error('La tabla no tiene filas');
  const name = (menu.getAttribute('aria-label') ?? '').replace(/^Acciones de /, '');
  await user.click(menu);
  return name;
}

beforeEach(() => {
  localStorage.clear();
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

describe('Usuarios', () => {
  it('cada acción aparece con el permiso que le corresponde', async () => {
    const { user } = renderUsers();
    // users:create → «Nuevo usuario».
    expect(await screen.findByRole('button', { name: 'Nuevo usuario' }, { timeout: 8000 })).toBeEnabled();
    await openFirstRowMenu(user);
    // users:update, users:revoke_sessions, users:suspend y users:delete.
    for (const name of [
      'Copiar correo',
      'Editar usuario',
      'Asignar contraseña temporal',
      'Cerrar sesiones',
      'Suspender usuario',
      'Desactivar usuario',
      'Eliminar usuario',
    ]) {
      expect(screen.getByRole('menuitem', { name })).toBeInTheDocument();
    }
  });

  it('crea un usuario con contraseña temporal', async () => {
    const { user } = renderUsers();
    await user.click(await screen.findByRole('button', { name: 'Nuevo usuario' }, { timeout: 8000 }));
    const dialog = await screen.findByRole('dialog', { name: 'Nuevo usuario' });
    await user.type(within(dialog).getByLabelText(/^Nombre \*/), 'Luis');
    await user.type(within(dialog).getByLabelText(/^Apellidos/), 'Pérez');
    await user.type(within(dialog).getByLabelText(/^Correo/), 'luis.perez@ejemplo.com');
    await user.type(within(dialog).getByLabelText(/^Nombre de usuario/), 'lperez');
    await user.type(within(dialog).getByLabelText(/^Contraseña temporal/), 'corta');
    await user.click(within(dialog).getByRole('button', { name: 'Crear usuario' }));
    expect(await within(dialog).findByText('Usa al menos 12 caracteres')).toBeInTheDocument();

    await user.clear(within(dialog).getByLabelText(/^Contraseña temporal/));
    await user.type(within(dialog).getByLabelText(/^Contraseña temporal/), 'temporal segura 2026');
    await user.click(within(dialog).getByRole('button', { name: 'Crear usuario' }));
    expect(await screen.findByText('Usuario creado', {}, { timeout: 5000 })).toBeInTheDocument();
  });

  it('al crear, ofrece solo los roles activos y permite elegir varios', async () => {
    const { user } = renderUsers();
    await user.click(await screen.findByRole('button', { name: 'Nuevo usuario' }, { timeout: 8000 }));
    const dialog = await screen.findByRole('dialog', { name: 'Nuevo usuario' });
    await user.type(within(dialog).getByLabelText(/^Nombre \*/), 'Rita');
    await user.type(within(dialog).getByLabelText(/^Apellidos/), 'Rol');
    await user.type(within(dialog).getByLabelText(/^Correo/), 'rita.rol@ejemplo.com');
    await user.type(within(dialog).getByLabelText(/^Nombre de usuario/), 'rrol');
    await user.type(within(dialog).getByLabelText(/^Contraseña temporal/), 'temporal segura 2026');

    await user.click(within(dialog).getByRole('combobox', { name: 'Roles' }));
    const list = await screen.findByRole('listbox', {}, { timeout: 5000 });
    expect(within(list).getByRole('option', { name: /^Consulta/ })).toBeInTheDocument();
    // «Auditor» está inactivo en los datos de demostración: no se ofrece.
    expect(within(list).queryByRole('option', { name: /^Auditor/ })).not.toBeInTheDocument();
    await user.click(within(list).getByRole('option', { name: /^Consulta/ }));
    await user.keyboard('{Escape}');
    expect(await within(dialog).findByText('Consulta', {}, { timeout: 5000 })).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: 'Crear usuario' }));
    expect(await screen.findByText('Usuario creado', {}, { timeout: 5000 })).toBeInTheDocument();
  });

  it('elimina de forma lógica tras confirmar', async () => {
    const { user } = renderUsers();
    const name = await openFirstRowMenu(user);
    await user.click(screen.getByRole('menuitem', { name: 'Eliminar usuario' }));
    const dialog = await screen.findByRole('dialog', { name: 'Eliminar usuario' });
    expect(within(dialog).getByText(/El registro se conserva/)).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Eliminar' }));
    expect(await screen.findByText('Usuario eliminado', {}, { timeout: 5000 })).toBeInTheDocument();
    const table = screen.getByRole('table', { name: 'Usuarios de la organización' });
    await waitFor(() => expect(within(table).queryByText(name)).not.toBeInTheDocument());
  });
});

describe('Editar usuario', () => {
  it('guarda sus roles y los muestra seleccionados al volver a editar', async () => {
    const { user } = renderUsers();
    const name = await openFirstRowMenu(user);
    await user.click(screen.getByRole('menuitem', { name: 'Editar usuario' }));
    let dialog = await screen.findByRole('dialog', { name: `Editar ${name}` });
    let roles = await within(dialog).findByRole('combobox', { name: /^Roles/ });
    await waitFor(() => expect(roles).toBeEnabled(), { timeout: 5000 });
    expect(within(dialog).queryByText('Editor')).not.toBeInTheDocument();

    await user.click(roles);
    await user.click(await screen.findByRole('option', { name: 'Editor' }));
    await user.click(within(dialog).getByRole('button', { name: 'Guardar' }));
    expect(await screen.findByText('Usuario actualizado', {}, { timeout: 5000 })).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

    // Al volver a abrir, el rol guardado aparece seleccionado.
    await openFirstRowMenu(user);
    await user.click(screen.getByRole('menuitem', { name: 'Editar usuario' }));
    dialog = await screen.findByRole('dialog', { name: `Editar ${name}` });
    roles = await within(dialog).findByRole('combobox', { name: /^Roles/ });
    expect(await within(dialog).findByText('Editor', {}, { timeout: 5000 })).toBeInTheDocument();
  });
});

describe('Contraseña temporal', () => {
  it('obliga a cambiarla antes de entrar y luego vuelve a la pantalla pedida', async () => {
    const { user, router } = renderUsers('/admin/users', {
      email: 'demo@alexia.dev',
      mustChangePassword: true,
    });
    expect(await screen.findByRole('heading', { name: 'Crea tu contraseña' }, { timeout: 8000 })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/auth/change-password');

    await user.type(screen.getByLabelText(/^Contraseña temporal/), 'demo-alexia-2026');
    await user.type(screen.getByLabelText(/^Nueva contraseña/), 'mi frase nueva y larga');
    await user.type(screen.getByLabelText(/^Confirmar nueva contraseña/), 'mi frase nueva y larga');
    await user.click(screen.getByRole('button', { name: 'Guardar contraseña' }));

    await waitFor(() => expect(router.state.location.pathname).toBe('/admin/users'), { timeout: 8000 });
  });

  it('filtra desde el encabezado por nombre y estado, y descarga el Excel con esos filtros', async () => {
    const createObjectURL = vi.fn((blob: Blob) => (blob.size > 0 ? 'blob:usuarios' : ''));
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL, revokeObjectURL: vi.fn() }));
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
    const { user } = renderUsers();
    const table = await screen.findByRole('table', { name: 'Usuarios de la organización' }, { timeout: 8000 });

    await user.type(within(table).getByLabelText('Filtrar Usuario'), 'aguilar');
    await waitFor(() => expect(within(table).getByText('Ana Aguilar')).toBeInTheDocument(), { timeout: 5000 });
    await waitFor(() => expect(within(table).queryByText('Ana Benítez')).not.toBeInTheDocument(), { timeout: 5000 });

    await user.click(within(table).getByRole('combobox', { name: 'Filtrar Estado' }));
    await user.click(await screen.findByRole('option', { name: 'Inactivo' }));
    await waitFor(() => expect(within(table).queryByText('Ana Aguilar')).not.toBeInTheDocument(), { timeout: 5000 });
    expect(await within(table).findByText('Héctor Aguilar', {}, { timeout: 5000 })).toBeInTheDocument();
    // Los filtros viven en el encabezado; la toolbar cuenta las columnas filtradas.
    expect(within(table).getByLabelText('Filtrar Usuario')).toHaveValue('aguilar');
    expect(screen.getByRole('button', { name: 'Limpiar filtros (2 columnas filtradas)' })).toBeEnabled();

    await user.click(screen.getByRole('button', { name: 'Exportar como Excel' }));
    expect(await screen.findByText('Archivo de Excel descargado', {}, { timeout: 8000 })).toBeInTheDocument();
    expect(createObjectURL).toHaveBeenCalledTimes(1);
    const link = click.mock.contexts[0] as HTMLAnchorElement;
    expect(link.download).toMatch(/^usuarios-\d{4}-\d{2}-\d{2}\.xlsx$/);
    const blob = createObjectURL.mock.calls[0]?.[0];
    expect(blob?.type).toBe('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    const text = new TextDecoder().decode(new Uint8Array(await (blob as Blob).arrayBuffer()));
    // Solo lo filtrado: Héctor (inactivo) sí, Ana (activa) no.
    expect(text).toContain('Héctor');
    expect(text).not.toContain('ana.aguilar@');
    click.mockRestore();
  });
});
