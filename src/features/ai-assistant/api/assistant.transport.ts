import type { AssistantRequest } from '../schemas/assistant.schema';

export interface TransportCallbacks {
  /** La conexión quedó abierta (p. ej. llegaron los encabezados): ahora el servicio procesa. */
  onOpen: () => void;
  /** Recibe el evento sin validar: quien lo consume lo valida con Zod. */
  onEvent: (event: unknown) => void;
}

/**
 * Comunicación con Alexia AI, agnóstica al proveedor. Resuelve cuando el stream termina; rechaza
 * si no se pudo conectar o se cortó. Respeta `signal` (cancelar detiene la recepción en el
 * cliente; no garantiza detener la inferencia en el servidor).
 */
export interface AssistantTransport {
  readonly simulated: boolean;
  send(request: AssistantRequest, callbacks: TransportCallbacks, signal: AbortSignal): Promise<void>;
}

/** Errores de transporte que la interfaz distingue. */
export class AssistantTransportError extends Error {
  readonly kind: 'connection' | 'unavailable' | 'interrupted' | 'forbidden';
  constructor(kind: AssistantTransportError['kind']) {
    super(kind);
    this.name = 'AssistantTransportError';
    this.kind = kind;
  }
}
