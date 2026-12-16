/**
 * El módulo existe en la interfaz, pero el backend todavía no publica su contrato.
 * Lo lanzan los adaptadores usados con VITE_USE_MOCKS=false, para no simular datos reales.
 */
export class IntegrationPendingError extends Error {
  constructor(resource: string) {
    super(`"${resource}" aún no tiene un endpoint en el backend.`);
    this.name = 'IntegrationPendingError';
  }
}
