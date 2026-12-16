import { ThemeProvider } from '@mui/material/styles';
import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { NotificationsProvider } from '@shared/ui';
import { queryClient } from '../providers/queryClient';
import { theme } from '../theme';

// Debe definirse antes de importar las páginas: los adaptadores se eligen al cargar el módulo.
vi.hoisted(() => vi.stubEnv('VITE_USE_MOCKS', 'false'));

const renderPage = (page: ReactNode) =>
  render(
    <ThemeProvider theme={theme}>
      <QueryClientProvider client={queryClient}>
        <NotificationsProvider>
          <MemoryRouter>{page}</MemoryRouter>
        </NotificationsProvider>
      </QueryClientProvider>
    </ThemeProvider>,
  );

/** Con el backend real y sin endpoints publicados, la interfaz no debe inventar datos. */
describe('sin mocks', () => {
  it('el panel muestra "—" y avisa que falta la integración', async () => {
    const { default: DashboardPage } = await import('../../features/dashboard/pages/DashboardPage');
    renderPage(<DashboardPage />);
    await waitFor(() => expect(screen.getAllByText('Pendiente de integración')).toHaveLength(2));
    await waitFor(() => expect(screen.getAllByText('—')).toHaveLength(4));
    expect(screen.queryByText('Datos de demostración')).not.toBeInTheDocument();
  });

  it('aplicaciones avisa que falta la integración', async () => {
    const { default: ApplicationsPage } = await import('../../features/applications/pages/ApplicationsPage');
    renderPage(<ApplicationsPage />);
    await waitFor(() => expect(screen.getAllByText('Pendiente de integración')).toHaveLength(1));
    expect(screen.queryByText('Datos de demostración')).not.toBeInTheDocument();
  });
});
