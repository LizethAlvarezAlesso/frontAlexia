import type { AssistantTransport } from './assistant.transport';
import { AssistantTransportError } from './assistant.transport';

/**
 * El servicio de Alexia AI aún no existe: sin endpoint, cada solicitud responde «no disponible».
 * Al publicarse el contrato, aquí va el adaptador HTTP (POST con streaming SSE vía Fetch).
 */
export const assistantPending: AssistantTransport = {
  simulated: false,
  send: () => Promise.reject(new AssistantTransportError('unavailable')),
};
