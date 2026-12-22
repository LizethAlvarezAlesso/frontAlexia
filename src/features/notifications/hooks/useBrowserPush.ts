import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { browserPush, type BrowserPushAvailability, type BrowserPushPermission } from '../api/browserPush';
import { notificationsApi } from '../api/notifications.api';
import { notificationsQueryKeys } from '../query-keys';

/** Preferencia de este navegador (no es un secreto): la persona apagó los avisos aquí. */
const OPT_OUT_STORAGE_KEY = 'alexia:browser-push-off';

const readOptOut = () => {
  try {
    return window.localStorage.getItem(OPT_OUT_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
};
const writeOptOut = (value: boolean) => {
  try {
    if (value) window.localStorage.setItem(OPT_OUT_STORAGE_KEY, 'true');
    else window.localStorage.removeItem(OPT_OUT_STORAGE_KEY);
  } catch {
    // Sin almacenamiento la preferencia dura lo que la pestaña.
  }
};

/**
 * - `checking`: aún se comprueba si el navegador puede recibir avisos.
 * - `unconfigured`: el servicio no está configurado (o se usan mocks): no se ofrece.
 * - `unsupported`: el navegador no admite avisos.
 * - `blocked`: la persona bloqueó las notificaciones del sitio; solo se cambia desde el navegador.
 * - `prompt`: apagados y el navegador pedirá permiso al activarlos.
 * - `off` / `on`: apagados (con permiso ya concedido) o encendidos.
 */
export type BrowserPushStatus = 'checking' | 'unconfigured' | 'unsupported' | 'blocked' | 'prompt' | 'off' | 'on';

function statusOf(
  availability: BrowserPushAvailability | undefined,
  permission: BrowserPushPermission,
  optedOut: boolean,
): BrowserPushStatus {
  if (availability === undefined) return 'checking';
  if (availability !== 'available') return availability;
  if (permission === 'denied') return 'blocked';
  if (permission === 'default') return 'prompt';
  return optedOut ? 'off' : 'on';
}

/**
 * Avisos del navegador para la persona con sesión. Con permiso concedido se vuelve a registrar el
 * token en cada inicio de sesión: así queda asociado a la sesión vigente (el backend no envía a
 * sesiones cerradas) y se renueva si FCM lo cambió.
 */
export function useBrowserPush(enabled: boolean) {
  const queryClient = useQueryClient();
  const [optedOut, setOptedOut] = useState(readOptOut);
  const [permission, setPermission] = useState<BrowserPushPermission>(() => browserPush.permission());
  const { data: availability } = useQuery({
    queryKey: notificationsQueryKeys.browserPushAvailability(),
    queryFn: () => browserPush.availability(),
    enabled,
    staleTime: Infinity,
    retry: false,
  });
  const available = enabled && availability === 'available';
  const status = statusOf(availability, permission, optedOut);

  // Refresca el registro al entrar con los avisos encendidos.
  useEffect(() => {
    if (status !== 'on') return;
    let cancelled = false;
    void (async () => {
      try {
        const token = await browserPush.currentToken();
        if (token && !cancelled) await notificationsApi.registerDevice(token);
      } catch {
        // Sin registro solo faltan los avisos del sistema: la bandeja sigue funcionando.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [status]);

  // Una notificación recibida actualiza al momento el contador y la bandeja.
  useEffect(() => {
    if (!available) return;
    return browserPush.onMessage(() => {
      void queryClient.invalidateQueries({ queryKey: notificationsQueryKeys.all });
    });
  }, [available, queryClient]);

  const turnOn = useMutation({
    mutationFn: async () => {
      const token = await browserPush.obtainToken();
      setPermission(browserPush.permission());
      if (token === null) return false;
      await notificationsApi.registerDevice(token);
      return true;
    },
    onSuccess: (registered) => {
      if (!registered) return;
      writeOptOut(false);
      setOptedOut(false);
    },
  });

  const turnOff = useMutation({
    mutationFn: async () => {
      const token = await browserPush.currentToken();
      if (token) {
        await notificationsApi.unregisterDevice(token);
        await browserPush.releaseToken();
      }
    },
    onSettled: () => {
      // Aunque falle la baja en el servidor, este navegador deja de registrarse.
      writeOptOut(true);
      setOptedOut(true);
    },
  });

  return {
    status,
    pending: turnOn.isPending || turnOff.isPending,
    failed: turnOn.isError,
    turnOn: () => turnOn.mutate(),
    turnOff: () => turnOff.mutate(),
  };
}
