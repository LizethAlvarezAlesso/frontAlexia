import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { BrowserPushAvailability, BrowserPushPermission } from '../api/browserPush';

const fake = vi.hoisted(() => ({
  availability: 'available' as BrowserPushAvailability,
  permission: 'default' as BrowserPushPermission,
  token: 'fcm:token-1' as string | null,
  listener: null as (() => void) | null,
  obtainToken: vi.fn(),
  currentToken: vi.fn(),
  releaseToken: vi.fn(),
}));
vi.mock('../api/browserPush', () => ({
  browserPush: {
    availability: () => Promise.resolve(fake.availability),
    permission: () => fake.permission,
    obtainToken: fake.obtainToken,
    currentToken: fake.currentToken,
    releaseToken: fake.releaseToken,
    onMessage: (listener: () => void) => {
      fake.listener = listener;
      return () => {
        fake.listener = null;
      };
    },
  },
}));
const api = vi.hoisted(() => ({ registerDevice: vi.fn(), unregisterDevice: vi.fn() }));
vi.mock('../api/notifications.api', () => ({ notificationsApi: api }));

const { useBrowserPush } = await import('../hooks/useBrowserPush');
const { BrowserPushControl } = await import('../components/BrowserPushControl');

function Harness({ enabled = true }: { enabled?: boolean }) {
  const push = useBrowserPush(enabled);
  return (
    <BrowserPushControl
      status={push.status}
      pending={push.pending}
      failed={push.failed}
      onTurnOn={push.turnOn}
      onTurnOff={push.turnOff}
    />
  );
}

function renderWithClient(ui: ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const invalidate = vi.spyOn(client, 'invalidateQueries');
  render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
  return { invalidate };
}

const toggle = () => screen.findByRole('switch', { name: 'Avisos del navegador' });

beforeEach(() => {
  window.localStorage.clear();
  fake.availability = 'available';
  fake.permission = 'default';
  fake.token = 'fcm:token-1';
  fake.obtainToken.mockReset().mockImplementation(() => {
    fake.permission = 'granted';
    return Promise.resolve(fake.token);
  });
  fake.currentToken.mockReset().mockImplementation(() =>
    Promise.resolve(fake.permission === 'granted' ? fake.token : null),
  );
  fake.releaseToken.mockReset().mockResolvedValue(undefined);
  api.registerDevice.mockReset().mockResolvedValue(undefined);
  api.unregisterDevice.mockReset().mockResolvedValue(undefined);
});

describe('avisos del navegador', () => {
  it.each([
    ['unconfigured', 'Servicio no disponible por ahora.'],
    ['unsupported', 'Este navegador no admite avisos.'],
  ] as const)('sin servicio o sin soporte (%s) lo explican y no se pueden activar', async (availability, text) => {
    fake.availability = availability;
    renderWithClient(<Harness />);
    expect(await screen.findByText(text)).toBeInTheDocument();
    expect(await toggle()).toBeDisabled();
    expect(fake.obtainToken).not.toHaveBeenCalled();
  });

  it('no piden permiso solo por mostrarse', async () => {
    renderWithClient(<Harness />);
    expect(await screen.findByText(/El navegador te pedirá permiso/)).toBeInTheDocument();
    expect(await toggle()).toBeEnabled();
    expect(fake.obtainToken).not.toHaveBeenCalled();
  });

  it('se activan a pedido: piden permiso y registran el navegador', async () => {
    renderWithClient(<Harness />);
    const control = await toggle();
    expect(control).not.toBeChecked();
    expect(api.registerDevice).not.toHaveBeenCalled();

    await userEvent.click(control);
    await waitFor(() => expect(control).toBeChecked());
    expect(fake.obtainToken).toHaveBeenCalledTimes(1);
    expect(api.registerDevice).toHaveBeenCalledWith('fcm:token-1');
  });

  it('si la persona niega el permiso, explica cómo cambiarlo y no registra nada', async () => {
    fake.obtainToken.mockImplementation(() => {
      fake.permission = 'denied';
      return Promise.resolve(null);
    });
    renderWithClient(<Harness />);
    await userEvent.click(await toggle());
    expect(await screen.findByText(/Bloqueados en este navegador/)).toBeInTheDocument();
    expect(await toggle()).toBeDisabled();
    expect(api.registerDevice).not.toHaveBeenCalled();
  });

  it('con permiso concedido renueva el registro al entrar y actualiza la bandeja al recibir', async () => {
    fake.permission = 'granted';
    const { invalidate } = renderWithClient(<Harness />);
    await waitFor(() => expect(api.registerDevice).toHaveBeenCalledWith('fcm:token-1'));
    expect(await toggle()).toBeChecked();

    fake.listener?.();
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['notifications'] });
  });

  it('se apagan en este navegador: baja en el servidor, token anulado y sin re-registro', async () => {
    fake.permission = 'granted';
    renderWithClient(<Harness />);
    const control = await toggle();
    await waitFor(() => expect(api.registerDevice).toHaveBeenCalledTimes(1));

    await userEvent.click(control);
    await waitFor(() => expect(control).not.toBeChecked());
    expect(api.unregisterDevice).toHaveBeenCalledWith('fcm:token-1');
    expect(fake.releaseToken).toHaveBeenCalledTimes(1);
    expect(window.localStorage.getItem('alexia:browser-push-off')).toBe('true');
    expect(api.registerDevice).toHaveBeenCalledTimes(1);
  });

  it('muestra un error propio si no se pudo activar', async () => {
    api.registerDevice.mockRejectedValue(new Error('detalle interno'));
    renderWithClient(<Harness />);
    await userEvent.click(await toggle());
    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos activar los avisos.');
    expect(screen.queryByText('detalle interno')).not.toBeInTheDocument();
  });
});
