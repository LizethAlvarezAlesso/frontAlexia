import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NotificationsProvider } from '@shared/ui';
import { appRoutes } from '../router/routes';
import { ThemePreferencesProvider } from '../theme';

function renderPermissions(path = '/admin/permissions') {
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
  return userEvent.setup();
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

describe('Permisos', () => {
  it('crea una acción de un módulo con el código <módulo>.<acción>', async () => {
    const user = renderPermissions();
    await user.click(await screen.findByRole('button', { name: 'Nuevo permiso' }, { timeout: 8000 }));
    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('combobox', { name: /Módulo/ }));
    await user.click(await screen.findByRole('option', { name: /Usuarios/ }));
    await user.type(within(dialog).getByRole('textbox', { name: /Nombre/ }), 'Nuevo usuario');
    expect(within(dialog).getByRole('textbox', { name: /Acción/ })).toHaveValue('nuevo_usuario');
    expect(within(dialog).getByText('Código: admin.users.nuevo_usuario')).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Guardar' }));
    expect(await screen.findByText(/Permiso creado/)).toBeInTheDocument();
  });

  it('deniega un permiso a una persona aunque su rol lo dé', async () => {
    const user = renderPermissions('/admin/permissions?tab=users');
    await user.click(await screen.findByRole('combobox', { name: 'Persona' }, { timeout: 8000 }));
    await user.click(await screen.findByRole('option', { name: /Carlos Méndez/ }));
    // En pantallas pequeñas cada módulo es un acordeón.
    await user.click(await screen.findByRole('button', { name: /Usuarios\s*\d+\s*\/\s*\d+$/ }));
    const list = await screen.findByRole('list', { name: 'Permisos de Usuarios' });
    await user.click(within(list).getByRole('button', { name: 'Denegar Usuarios › Consultar' }));

    const dialog = await screen.findByRole('dialog');
    await user.type(within(dialog).getByRole('textbox', { name: /Motivo/ }), 'Revisión de accesos');
    await user.click(within(dialog).getByRole('button', { name: 'Guardar' }));

    expect(await screen.findByText('Excepción guardada')).toBeInTheDocument();
    expect(await within(list).findByText('Denegado por excepción')).toBeInTheDocument();
    // El filtro de excepciones muestra solo los permisos con excepción.
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await user.click(screen.getByRole('button', { name: 'Excepciones' }));
    expect(within(list).getAllByRole('listitem')).toHaveLength(1);
  });

  it('muestra los roles asignados en forma compacta y los cambia desde el panel lateral', async () => {
    const user = renderPermissions('/admin/permissions?tab=users');
    expect(await screen.findByText('Elige a una persona', {}, { timeout: 8000 })).toBeInTheDocument();
    await user.click(screen.getByRole('combobox', { name: 'Persona' }));
    await user.click(await screen.findByRole('option', { name: /Lucía Torres/ }));
    const assigned = await screen.findByRole('region', { name: 'Roles asignados' });
    expect(within(assigned).getByRole('button', { name: 'Administrar roles' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Resumen de permisos' })).toHaveTextContent('Excepciones');

    await user.click(within(assigned).getByRole('button', { name: 'Administrar roles' }));
    const drawer = await screen.findByRole('dialog', { name: 'Administrar roles' });
    const save = within(drawer).getByRole('button', { name: 'Guardar roles' });
    expect(save).toBeDisabled();
    const consulta = within(drawer).getByRole('checkbox', { name: 'Consulta' });
    const wasChecked = (consulta as HTMLInputElement).checked;
    await user.click(consulta);
    expect(save).toBeEnabled();
    // Cancelar descarta el borrador.
    await user.click(within(drawer).getByRole('button', { name: 'Cancelar' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await user.click(within(assigned).getByRole('button', { name: 'Administrar roles' }));
    const reopened = await screen.findByRole('dialog', { name: 'Administrar roles' });
    expect((within(reopened).getByRole('checkbox', { name: 'Consulta' }) as HTMLInputElement).checked).toBe(wasChecked);
    await user.click(within(reopened).getByRole('checkbox', { name: 'Consulta' }));
    await user.click(within(reopened).getByRole('button', { name: 'Guardar roles' }));
    expect(await screen.findByText('Roles actualizados')).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });
});

describe('Permisos por rol', () => {
  beforeEach(() => {
    // Escritorio: dos paneles.
    vi.stubGlobal('matchMedia', (media: string) => ({
      matches: false,
      media,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      addListener: () => undefined,
      removeListener: () => undefined,
    }));
  });

  const openModule = async (user: ReturnType<typeof userEvent.setup>, name: string) =>
    user.click(within(await screen.findByRole('list', { name: 'Módulos' })).getByRole('button', { name: new RegExp(name) }));

  async function chooseRole(user: ReturnType<typeof userEvent.setup>, name: string) {
    await user.click(await screen.findByRole('combobox', { name: 'Rol' }, { timeout: 8000 }));
    await user.click(await screen.findByRole('option', { name: new RegExp(name) }));
  }

  it('no elige un rol por su cuenta y deja el rol de la plataforma en solo consulta', async () => {
    const user = renderPermissions('/admin/permissions?tab=roles');
    expect(await screen.findByText('Elige un rol', {}, { timeout: 8000 })).toBeInTheDocument();
    await chooseRole(user, 'Administrador TI');
    expect(await screen.findByText(/Es un rol de la plataforma/)).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'Inicio › Acceder' })).toBeDisabled();
    expect(screen.queryByRole('button', { name: 'Guardar cambios' })).not.toBeInTheDocument();
  });

  it('con un filtro, la selección masiva solo toca lo visible; volver al estado original no cuenta', async () => {
    const user = renderPermissions('/admin/permissions?tab=roles');
    await chooseRole(user, 'Consulta');
    await openModule(user, 'Usuarios');
    // Un cambio que vuelve a su estado original deja de contar.
    await user.click(screen.getByRole('checkbox', { name: 'Usuarios › Crear' }));
    expect(screen.getByText('1 cambio sin guardar')).toBeInTheDocument();
    await user.click(screen.getByRole('checkbox', { name: 'Usuarios › Crear' }));
    expect(screen.getByText('Sin cambios')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Sin asignar' }));
    const list = screen.getByRole('list', { name: 'Permisos de Usuarios' });
    const unassigned = within(list).getAllByRole('checkbox');
    await user.click(screen.getByRole('checkbox', { name: 'Seleccionar todos los visibles' }));
    await user.click(screen.getByRole('button', { name: 'Todos' }));
    expect(screen.getByRole('checkbox', { name: 'Usuarios › Crear' })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'Usuarios › Consultar' })).toBeChecked();
    expect(screen.getByText(`${unassigned.length} cambios sin guardar`)).toBeInTheDocument();
    // Los demás módulos no cambian.
    await openModule(user, 'Roles');
    expect(screen.getByRole('checkbox', { name: 'Roles › Acceder' })).not.toBeChecked();
  });

  it('pide confirmación antes de cambiar de rol con cambios sin guardar', async () => {
    const user = renderPermissions('/admin/permissions?tab=roles');
    await chooseRole(user, 'Consulta');
    await openModule(user, 'Usuarios');
    await user.click(screen.getByRole('checkbox', { name: 'Usuarios › Crear' }));
    await chooseRole(user, 'Administrador TI');
    const dialog = await screen.findByRole('dialog', { name: 'Cambios sin guardar' });
    await user.click(within(dialog).getByRole('button', { name: 'Cancelar' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(screen.getByRole('checkbox', { name: 'Usuarios › Crear' })).toBeChecked();
    expect(screen.getByRole('combobox', { name: 'Rol' })).toHaveValue('Consulta');
  });
  it('en pantallas pequeñas muestra los módulos como acordeones con el mismo borrador', async () => {
    vi.stubGlobal('matchMedia', (media: string) => ({
      matches: true,
      media,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      addListener: () => undefined,
      removeListener: () => undefined,
    }));
    const user = renderPermissions('/admin/permissions?tab=roles');
    await chooseRole(user, 'Consulta');
    expect(screen.queryByRole('list', { name: 'Módulos' })).not.toBeInTheDocument();
    const usuarios = await screen.findByRole('button', { name: /Usuarios/, expanded: false });
    await user.click(usuarios);
    await user.click(await screen.findByRole('checkbox', { name: 'Usuarios › Crear' }));
    expect(screen.getByText('1 cambio sin guardar')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Roles/, expanded: false }));
    expect(await screen.findByRole('checkbox', { name: 'Roles › Acceder' })).toBeInTheDocument();
    expect(screen.getByText('1 cambio sin guardar')).toBeInTheDocument();
  });

  // Guarda en los datos de ejemplo (duran toda la ejecución): va al final.
  it('acumula cambios entre módulos y los guarda tras confirmar', async () => {
    const user = renderPermissions('/admin/permissions?tab=roles');
    await chooseRole(user, 'Consulta');
    await openModule(user, 'Usuarios');
    await user.click(screen.getByRole('checkbox', { name: 'Usuarios › Crear' }));
    expect(screen.getByText('1 cambio sin guardar')).toBeInTheDocument();

    await openModule(user, 'Roles');
    await user.click(screen.getByRole('checkbox', { name: 'Roles › Acceder' }));
    await openModule(user, 'Usuarios');
    expect(screen.getByRole('checkbox', { name: 'Usuarios › Crear' })).toBeChecked();
    expect(screen.getByText('2 cambios sin guardar')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }));
    const dialog = await screen.findByRole('dialog', { name: 'Confirmar cambios de permisos' });
    expect(within(dialog).getByText('Se agregarán 2 permisos.')).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Confirmar cambios' }));
    expect(await screen.findByText('Permisos del rol actualizados', {}, { timeout: 5000 })).toBeInTheDocument();
    expect(await screen.findByText('Sin cambios')).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(screen.getByRole('checkbox', { name: 'Usuarios › Crear' })).toBeChecked();
  });

});
