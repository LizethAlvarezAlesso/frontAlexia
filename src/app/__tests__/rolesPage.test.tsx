import { ThemeProvider } from '@mui/material/styles';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { appRoutes } from '../router/routes';
import { theme } from '../theme';
import { NotificationsProvider } from '@shared/ui';

function renderRoles() {
  localStorage.setItem(
    'alexia.mock.session',
    JSON.stringify({ id: '1', name: 'Ana Ruiz', email: 'ana@ejemplo.com', role: 'admin', emailVerified: true }),
  );
  const router = createMemoryRouter(appRoutes, { initialEntries: ['/admin/roles'] });
  render(
    <ThemeProvider theme={theme}>
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
        <NotificationsProvider>
          <RouterProvider router={router} />
        </NotificationsProvider>
      </QueryClientProvider>
    </ThemeProvider>,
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

describe('Roles', () => {
  it('lista los roles y no deja eliminar el de la plataforma ni uno en uso', async () => {
    renderRoles();
    const table = await screen.findByRole('table', { name: 'Roles' }, { timeout: 8000 });
    expect(await within(table).findByText('Administrador', undefined, { timeout: 5000 })).toBeInTheDocument();
    expect(within(table).getByRole('button', { name: 'Eliminar Administrador' })).toBeDisabled();
    expect(within(table).getByRole('button', { name: 'Eliminar Consulta' })).toBeDisabled();
    expect(within(table).getByRole('button', { name: 'Eliminar Auditor' })).toBeEnabled();
  });

  it('crea un rol con permisos elegidos por módulo', async () => {
    const user = renderRoles();
    await user.click(await screen.findByRole('button', { name: 'Nuevo rol' }, { timeout: 8000 }));
    const dialog = await screen.findByRole('dialog');
    await user.type(await within(dialog).findByRole('textbox', { name: /Nombre/ }), 'Mesa de ayuda');
    expect(within(dialog).getByRole('textbox', { name: /Código/ })).toHaveValue('mesa_de_ayuda');

    await user.click(await within(dialog).findByRole('checkbox', { name: 'Todos los permisos de Usuarios' }));
    expect(within(dialog).getByText('4 de 13 permisos seleccionados.')).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Guardar' }));

    expect(await screen.findByText('Rol creado')).toBeInTheDocument();
    expect(await screen.findByText('Mesa de ayuda')).toBeInTheDocument();
  });
});
