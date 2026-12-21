import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider, type RouteObject } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Role } from '@features/auth';
import type * as ModulesFeature from '@features/modules';
import type { AppRouteHandle } from '@shared/lib';
import { NotificationsProvider } from '@shared/ui';
import { AdminShell } from '../router/AdminShell';
import { ThemePreferencesProvider } from '../theme';

/** Transporte controlado por la prueba: el asistente real aún no existe. */
const transport = vi.hoisted(() => {
  const calls: {
    message: string;
    onOpen: () => void;
    onEvent: (event: unknown) => void;
    signal: AbortSignal;
    resolve: () => void;
  }[] = [];
  return {
    calls,
    assistantTransport: {
      simulated: false,
      send: (
        request: { message: string },
        callbacks: { onOpen: () => void; onEvent: (event: unknown) => void },
        signal: AbortSignal,
      ) =>
        new Promise<void>((resolve) => {
          calls.push({ message: request.message, ...callbacks, signal, resolve });
        }),
    },
  };
});
vi.mock('@features/ai-assistant/api/assistant.api', () => ({ assistantTransport: transport.assistantTransport }));

vi.mock('@features/modules', async (importOriginal) => {
  const original = await importOriginal<typeof ModulesFeature>();
  const { useQuery } = await import('@tanstack/react-query');
  return { ...original, useNavigation: () => useQuery({ queryKey: ['test-menu'], queryFn: () => [] }) };
});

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

const pages: RouteObject[] = [
  { path: 'dashboard', element: <h1>Página inicio</h1>, handle: { title: 'Inicio' } satisfies AppRouteHandle },
  { path: 'clients', element: <h1>Página clientes</h1>, handle: { title: 'Clientes' } satisfies AppRouteHandle },
];

function session(role: Role, id = '1', name = 'Ana Ruiz') {
  localStorage.setItem('alexia.mock.session', JSON.stringify({ id, name, email: 'ana@ejemplo.com', role, emailVerified: true }));
}

async function renderShell(role: Role = 'editor') {
  session(role);
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const router = createMemoryRouter(
    [
      { element: <AdminShell />, children: pages },
      { path: '/auth/login', element: <h1>Inicio de sesión</h1> },
    ],
    { initialEntries: ['/dashboard'] },
  );
  render(
    <ThemePreferencesProvider>
      <QueryClientProvider client={queryClient}>
        <NotificationsProvider>
          <RouterProvider router={router} />
        </NotificationsProvider>
      </QueryClientProvider>
    </ThemePreferencesProvider>,
  );
  await screen.findByRole('button', { name: 'Cuenta de Ana Ruiz' }, { timeout: 3000 });
  return { user: userEvent.setup(), router, queryClient };
}

const trigger = () => screen.getByRole('button', { name: /^Alexia AI/ });
const panel = () => screen.getByRole('complementary', { name: 'Alexia AI' });
const composer = () => screen.getByRole('textbox', { name: 'Mensaje para Alexia AI' });

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  transport.calls.length = 0;
  setViewport(1440);
  vi.stubGlobal('scrollTo', () => undefined);
  Element.prototype.scrollIntoView = () => undefined;
});
afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Alexia AI', () => {
  it('abre y cierra desde el Navbar, con el foco en el campo de escritura', async () => {
    const { user } = await renderShell();
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
    await user.click(trigger());
    expect(trigger()).toHaveAttribute('aria-expanded', 'true');
    expect(within(panel()).getByText('Hola, Ana')).toBeInTheDocument();
    await waitFor(() => expect(composer()).toHaveFocus());
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('complementary', { name: 'Alexia AI' })).not.toBeInTheDocument());
  });

  it('en tableta se superpone y lleva el foco al campo de escritura', async () => {
    setViewport(800);
    const { user } = await renderShell();
    await user.click(trigger());
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText('Hola, Ana')).toBeInTheDocument();
    await waitFor(() => expect(composer()).toHaveFocus());
  });

  it('una sugerencia completa el campo sin enviar', async () => {
    const { user } = await renderShell();
    await user.click(trigger());
    await user.click(within(panel()).getByRole('button', { name: 'Generar un resumen' }));
    expect(composer()).toHaveValue('Genera un resumen de: ');
    expect(transport.calls).toHaveLength(0);
  });

  it('envía con Enter, muestra la respuesta progresiva y permite detenerla', async () => {
    const { user } = await renderShell();
    await user.click(trigger());
    await user.type(composer(), 'Primera línea{Shift>}{Enter}{/Shift}segunda');
    expect(transport.calls).toHaveLength(0);
    await user.keyboard('{Enter}');
    expect(transport.calls[0]?.message).toBe('Primera línea\nsegunda');
    expect(composer()).toHaveValue('');
    expect(screen.getByText('Conectando con Alexia AI...')).toBeInTheDocument();
    act(() => transport.calls[0]?.onOpen());
    expect(screen.getByText('Procesando tu consulta...')).toBeInTheDocument();
    act(() => transport.calls[0]?.onEvent({ type: 'message.delta', messageId: 'm', delta: 'Respuesta en curso' }));
    expect(screen.getByText('Respuesta en curso')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Detener respuesta' }));
    expect(transport.calls[0]?.signal.aborted).toBe(true);
    expect(screen.getByText('Dejaste de recibir la respuesta.')).toBeInTheDocument();
    expect(screen.getByText('Respuesta incompleta')).toBeInTheDocument();
  });

  it('la conversación sigue al cambiar de módulo y al cerrar el panel', async () => {
    const { user, router } = await renderShell();
    await user.click(trigger());
    await user.type(composer(), 'Hola{Enter}');
    act(() => {
      transport.calls[0]?.onEvent({ type: 'message.delta', messageId: 'm', delta: 'Listo.' });
      transport.calls[0]?.onEvent({ type: 'message.completed', messageId: 'm' });
      transport.calls[0]?.resolve();
    });
    await act(() => router.navigate('/clients'));
    expect(await screen.findByText('Página clientes')).toBeInTheDocument();
    expect(within(panel()).getByText('Listo.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Cerrar Alexia AI' }));
    await waitFor(() => expect(screen.queryByRole('complementary', { name: 'Alexia AI' })).not.toBeInTheDocument());
    await user.click(trigger());
    expect(within(panel()).getByText('Listo.')).toBeInTheDocument();
  });

  it('sin permiso de consulta se ve en solo lectura', async () => {
    const { user } = await renderShell('viewer');
    await user.click(trigger());
    expect(composer()).toBeDisabled();
    expect(within(panel()).queryByRole('button', { name: 'Generar un resumen' })).not.toBeInTheDocument();
  });

  it('al cerrar sesión se cancela la solicitud y se borra la conversación', async () => {
    const { user } = await renderShell();
    await user.click(trigger());
    await user.type(composer(), 'Dato privado{Enter}');
    const call = transport.calls[0];
    await user.click(screen.getByRole('button', { name: 'Cuenta de Ana Ruiz' }));
    await user.click(await screen.findByRole('menuitem', { name: 'Cerrar sesión' }));
    await waitFor(() => expect(call?.signal.aborted).toBe(true));
    expect(screen.queryByText('Dato privado')).not.toBeInTheDocument();
  });

  it('otra cuenta en la misma pestaña no ve la conversación anterior', async () => {
    const first = await renderShell();
    await first.user.click(trigger());
    await first.user.type(composer(), 'Dato de Ana{Enter}');
    session('editor', '2', 'Ana Ruiz');
    await act(() => first.queryClient.invalidateQueries());
    await waitFor(() => expect(transport.calls[0]?.signal.aborted).toBe(true));
    expect(screen.queryByText('Dato de Ana')).not.toBeInTheDocument();
  });
});
