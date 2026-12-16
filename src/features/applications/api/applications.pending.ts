import { IntegrationPendingError } from '@shared/api';
import type { ApplicationsRepository } from './applications.repository';

/** El catálogo de aplicaciones está en la fase 2 del backend. Reemplazar por applications.http.ts. */
export const applicationsPending: ApplicationsRepository = {
  list: () => Promise.reject(new IntegrationPendingError('Aplicaciones')),
};
