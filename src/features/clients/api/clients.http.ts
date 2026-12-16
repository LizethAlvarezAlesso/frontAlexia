import { httpClient, type Paginated } from '@shared/api';
import type { Client } from '../types';
import type { ClientsRepository } from './clients.repository';

/**
 * Adaptador REST. ⚠️ El backend todavía no publica `/clients`: rutas y campos son una propuesta.
 * Cuando exista en su OpenAPI, tipa las respuestas con `ApiResponseBody` y ajusta lo que difiera.
 */
export const clientsHttp: ClientsRepository = {
  list: ({ page, pageSize, search }, signal) =>
    httpClient.get<Paginated<Client>>('/clients', { page, pageSize, search }, { signal }),
  getById: (id, signal) => httpClient.get<Client>(`/clients/${id}`, undefined, { signal }),
  create: (data) => httpClient.post<Client>('/clients', data),
  update: (id, data) => httpClient.put<Client>(`/clients/${id}`, data),
  remove: (id) => httpClient.delete(`/clients/${id}`),
};
