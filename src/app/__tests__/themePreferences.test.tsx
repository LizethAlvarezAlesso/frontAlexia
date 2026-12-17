import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NotificationsProvider } from '@shared/ui';
import { appRoutes } from '../router/routes';
import {
  createThemePreferencesStore,
  DEFAULT_THEME_PREFERENCES,
  parseThemePreferences,
  readThemePreferences,
  THEME_PREFERENCES_STORAGE_KEY,
  ThemePreferencesProvider,
} from '../theme';

const KEY = THEME_PREFERENCES_STORAGE_KEY;

beforeEach(() => {
  localStorage.clear();
  document.documentElement.className = '';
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

afterEach(() => {
  vi.restoreAllMocks();
});

describe('almacenamiento de preferencias', () => {
  it('usa los valores predeterminados ante datos ausentes, dañados, viejos o desconocidos', () => {
    for (const raw of [
      null,
      '{no es json',
      JSON.stringify({ version: 2, mode: 'dark', palette: 'emerald' }),
      JSON.stringify({ version: 1, mode: 'dark', palette: 'rosa' }),
      JSON.stringify({ version: 1, mode: 'system', palette: 'alexia' }),
      JSON.stringify({ mode: 'dark' }),
      '"dark"',
    ]) {
      expect(parseThemePreferences(raw)).toEqual(DEFAULT_THEME_PREFERENCES);
    }
    expect(parseThemePreferences(JSON.stringify({ version: 1, mode: 'dark', palette: 'ocean' }))).toEqual({
      version: 1,
      mode: 'dark',
      palette: 'ocean',
    });
  });

  it('sigue funcionando si localStorage no está disponible', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('bloqueado');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('sin espacio');
    });
    expect(readThemePreferences()).toEqual(DEFAULT_THEME_PREFERENCES);
    const store = createThemePreferencesStore();
    expect(() => store.setMode('dark')).not.toThrow();
    expect(store.get().mode).toBe('dark');
  });

  it('guarda cada cambio y el restablecimiento borra la clave', () => {
    const store = createThemePreferencesStore();
    store.setMode('dark');
    store.setPalette('corporate-blue');
    expect(JSON.parse(localStorage.getItem(KEY) ?? 'null')).toEqual({
      version: 1,
      mode: 'dark',
      palette: 'corporate-blue',
    });
    expect(createThemePreferencesStore().get()).toEqual({ version: 1, mode: 'dark', palette: 'corporate-blue' });

    store.reset();
    expect(localStorage.getItem(KEY)).toBeNull();
    expect(store.get()).toEqual(DEFAULT_THEME_PREFERENCES);
  });
});

function renderApp(path = '/admin/users') {
  localStorage.setItem(
    'alexia.mock.session',
    JSON.stringify({ id: '1', name: 'Ana Ruiz', email: 'ana@ejemplo.com', role: 'admin', emailVerified: true }),
  );
  const router = createMemoryRouter(appRoutes, { initialEntries: [path] });
  const view = render(
    <ThemePreferencesProvider>
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
        <NotificationsProvider>
          <RouterProvider router={router} />
        </NotificationsProvider>
      </QueryClientProvider>
    </ThemePreferencesProvider>,
  );
  return { user: userEvent.setup(), router, view };
}

describe('Personalizar apariencia', () => {
  it('aplica y guarda modo y paleta al instante, sin perder el estado de la pantalla', async () => {
    const { user } = renderApp();
    const search = await screen.findByPlaceholderText('Buscar por nombre o correo', {}, { timeout: 8000 });
    await user.type(search, 'ana');

    await user.click(screen.getByRole('button', { name: 'Personalizar apariencia' }));
    const drawer = await screen.findByRole('dialog', { name: 'Personalizar apariencia' });

    const dark = within(drawer).getByRole('button', { name: 'Oscuro' });
    expect(dark).toHaveAttribute('aria-pressed', 'false');
    await user.click(dark);
    expect(dark).toHaveAttribute('aria-pressed', 'true');
    await waitFor(() => expect(document.documentElement).toHaveClass('dark'));

    await user.click(within(drawer).getByRole('button', { name: 'Esmeralda' }));
    expect(within(drawer).getByRole('button', { name: 'Esmeralda' })).toHaveAttribute('aria-pressed', 'true');
    expect(JSON.parse(localStorage.getItem(KEY) ?? 'null')).toEqual({ version: 1, mode: 'dark', palette: 'emerald' });

    // Cerrar no revierte, y la búsqueda escrita sigue ahí.
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Personalizar apariencia' })).not.toBeInTheDocument());
    expect(screen.getByPlaceholderText('Buscar por nombre o correo')).toHaveValue('ana');
    expect(document.documentElement).toHaveClass('dark');
  });

  it('restaura las preferencias guardadas y las restablece', async () => {
    localStorage.setItem(KEY, JSON.stringify({ version: 1, mode: 'dark', palette: 'ocean' }));
    const { user } = renderApp();
    await waitFor(() => expect(document.documentElement).toHaveClass('dark'));

    await user.click(await screen.findByRole('button', { name: 'Personalizar apariencia' }, { timeout: 8000 }));
    const drawer = await screen.findByRole('dialog', { name: 'Personalizar apariencia' });
    expect(within(drawer).getByRole('button', { name: 'Océano' })).toHaveAttribute('aria-pressed', 'true');

    await user.click(within(drawer).getByRole('button', { name: 'Restablecer valores predeterminados' }));
    expect(within(drawer).getByRole('button', { name: 'Claro' })).toHaveAttribute('aria-pressed', 'true');
    expect(within(drawer).getByRole('button', { name: 'Alexia' })).toHaveAttribute('aria-pressed', 'true');
    expect(localStorage.getItem(KEY)).toBeNull();
    await waitFor(() => expect(document.documentElement).toHaveClass('light'));
  });

  it('se conservan al navegar entre módulos', async () => {
    localStorage.setItem(KEY, JSON.stringify({ version: 1, mode: 'dark', palette: 'slate' }));
    const { router } = renderApp();
    await screen.findByPlaceholderText('Buscar por nombre o correo', {}, { timeout: 8000 });
    await router.navigate('/admin/roles');
    await waitFor(() => expect(router.state.location.pathname).toBe('/admin/roles'));
    expect(document.documentElement).toHaveClass('dark');
    expect(JSON.parse(localStorage.getItem(KEY) ?? 'null')).toMatchObject({ palette: 'slate' });
  });
});
