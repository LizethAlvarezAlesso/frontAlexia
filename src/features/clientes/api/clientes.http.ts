import { httpClient, type Paginated } from '@shared/api';
import type { Cliente } from '../types';
import type { ClientesRepository } from './clientes.repository';

/** Implementación contra tu backend real (REST). Ajusta las rutas a tu API. */
export const clientesHttp: ClientesRepository = {
  list: ({ page, pageSize, search }) =>
    httpClient.get<Paginated<Cliente>>('/clientes', { page, pageSize, search }),
  getById: (id) => httpClient.get<Cliente>(`/clientes/${id}`),
  create: (data) => httpClient.post<Cliente>('/clientes', data),
  update: (id, data) => httpClient.put<Cliente>(`/clientes/${id}`, data),
  remove: (id) => httpClient.delete(`/clientes/${id}`),
};
