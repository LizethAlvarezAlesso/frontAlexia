import { ThemeProvider } from '@mui/material/styles';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Role } from '@features/auth';
import { ApiError } from '@shared/api';
import { NotificationsProvider } from '@shared/ui';
import { clientsApi } from '../../features/clients/api/clients.api';
import ClientsPage from '../../features/clients/pages/ClientsPage';
import { theme } from '../theme';

function renderPage(role: Role = 'admin') {
  localStorage.setItem(
    'alexia.mock.session',
    JSON.stringify({ id: '1', name: 'Ana Ruiz', email: 'ana@ejemplo.com', role, emailVerified: true }),
  );
  render(
    <ThemeProvider theme={theme}>
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
        <NotificationsProvider>
          <MemoryRouter>
            <ClientsPage />
          </MemoryRouter>
        </NotificationsProvider>
      </QueryClientProvider>
    </ThemeProvider>,
  );
  return userEvent.setup();
}

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe('Clientes', () => {
  it('crea un cliente y lo muestra en la lista', async () => {
    const user = renderPage();
    await user.click(await screen.findByRole('button', { name: 'Nuevo cliente' }));
    const form = within(await screen.findByRole('dialog'));
    await user.type(form.getByLabelText(/Nombre completo/), 'Zoe Prueba');
    await user.type(form.getByLabelText(/Correo/), 'zoe@ejemplo.com');
    await user.click(form.getByRole('button', { name: 'Guardar' }));
    expect(await screen.findByText('Zoe Prueba', {}, { timeout: 3000 })).toBeInTheDocument();
    expect(screen.getByText('Cliente creado')).toBeInTheDocument();
  });

  it('pide confirmación antes de descartar cambios, pero no si no hay ninguno', async () => {
    const user = renderPage();
    const openForm = async () => user.click(await screen.findByRole('button', { name: 'Nuevo cliente' }));
    const isClosed = () => waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

    await openForm();
    await user.click(await screen.findByRole('button', { name: 'Cancelar' }));
    await isClosed();

    await openForm();
    await user.type(await screen.findByLabelText(/Nombre completo/), 'Zoe');
    await user.click(screen.getByRole('button', { name: 'Cancelar' }));
    await user.click(await screen.findByRole('button', { name: 'Descartar' }));
    await isClosed();
  });

  it('si la consulta falla, lo dice y permite reintentar, sin mostrar el detalle técnico', async () => {
    const list = vi.spyOn(clientsApi, 'list').mockRejectedValue(new ApiError(500, 'relation does not exist'));
    const user = renderPage();
    expect(await screen.findByText('No pudimos cargar la información')).toBeInTheDocument();
    expect(screen.queryByText('No se encontraron clientes')).not.toBeInTheDocument();
    expect(screen.queryByText(/relation/)).not.toBeInTheDocument();

    list.mockRestore();
    await user.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(await screen.findByText('Carlos Ramírez')).toBeInTheDocument();
  });

  it.each<[Role, number, number, number]>([
    ['viewer', 0, 0, 0],
    ['editor', 1, 10, 0],
    ['admin', 1, 10, 10],
  ])('%s ve solo las acciones permitidas', async (role, create, update, remove) => {
    renderPage(role);
    await screen.findByText('Carlos Ramírez');
    await waitFor(() => {
      expect(screen.queryAllByRole('button', { name: 'Nuevo cliente' })).toHaveLength(create);
      expect(screen.queryAllByRole('button', { name: 'Editar' })).toHaveLength(update);
      expect(screen.queryAllByRole('button', { name: 'Eliminar' })).toHaveLength(remove);
    });
  });
});
