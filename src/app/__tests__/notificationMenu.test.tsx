import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NotificationMenu } from '@features/notifications';
import { ThemePreferencesProvider } from '../theme';

// El adaptador de demostración guarda su estado por archivo de prueba: solo una prueba lo modifica.
function renderMenu(enabled = true) {
  render(
    <ThemePreferencesProvider>
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
        <NotificationMenu enabled={enabled} />
      </QueryClientProvider>
    </ThemePreferencesProvider>,
  );
  return userEvent.setup();
}

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal('matchMedia', (media: string) => ({
    matches: false,
    media,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    addListener: () => undefined,
    removeListener: () => undefined,
  }));
});

describe('Campana de notificaciones', () => {
  it('no aparece sin el permiso de la bandeja', () => {
    renderMenu(false);
    expect(screen.queryByRole('button', { name: /Notificaciones/ })).not.toBeInTheDocument();
  });

  it('muestra el contador, marca una como leída y luego todas', async () => {
    const user = renderMenu();
    await user.click(await screen.findByRole('button', { name: 'Notificaciones (2 sin leer)' }));

    const dialog = await screen.findByRole('dialog', { name: 'Notificaciones' });
    expect(await within(dialog).findByText('Ahora administras un grupo de seguridad')).toBeInTheDocument();
    expect(within(dialog).getByRole('tab', { name: 'Sin leer (2)' })).toBeInTheDocument();
    expect(within(dialog).getByText('Datos de demostración')).toBeInTheDocument();

    await user.click(
      within(dialog).getByRole('button', { name: 'Marcar «Ahora administras un grupo de seguridad» como leída' }),
    );
    expect(
      await within(dialog).findByRole('button', {
        name: 'Marcar «Ahora administras un grupo de seguridad» como no leída',
      }),
    ).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: 'Notificaciones (1 sin leer)', hidden: true })).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: 'Marcar todas como leídas' }));
    expect(await screen.findByRole('button', { name: 'Notificaciones', hidden: true })).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: 'Marcar todas como leídas' })).toBeDisabled();
  });

  // Corre después de la prueba anterior: el adaptador ya tiene todas leídas.
  it('filtra sin leer, muestra «Estás al día» y devuelve el foco a la campana', async () => {
    const user = renderMenu();
    const bell = await screen.findByRole('button', { name: 'Notificaciones' });
    await user.click(bell);
    const dialog = await screen.findByRole('dialog', { name: 'Notificaciones' });
    expect(await within(dialog).findAllByRole('listitem')).toHaveLength(3);

    await user.click(within(dialog).getByRole('tab', { name: 'Sin leer' }));
    expect(within(dialog).getByRole('tab', { name: 'Sin leer' })).toHaveAttribute('aria-selected', 'true');
    expect(await within(dialog).findByText('Estás al día')).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: 'Marcar todas como leídas' })).toBeDisabled();
    // Sin Firebase (mocks) los avisos se explican, pero no se ofrecen.
    expect(within(dialog).getByRole('switch', { name: 'Avisos del navegador' })).toBeDisabled();

    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(bell).toHaveFocus();
  });
});
