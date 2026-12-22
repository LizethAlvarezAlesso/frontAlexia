/**
 * Permiso de la bandeja propia. En el backend es `notifications.access` (migración 0007); lo tienen
 * los roles globales y se puede quitar con una excepción DENY. El backend autoriza cada solicitud.
 */
export const NOTIFICATIONS_PERMISSION = 'notifications:access';

/**
 * Cada cuánto se consulta el contador (ADR-019 del backend: primero consulta periódica, sin SSE).
 * TanStack Query la pausa mientras la pestaña está oculta.
 */
export const UNREAD_POLL_INTERVAL_MS = 60_000;

/** Lo que muestra el panel: las más recientes. */
export const PANEL_PAGE_SIZE = 20;
