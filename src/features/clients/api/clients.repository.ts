import type { PageParams, Paginated } from '@shared/api';
import type { ClientFormValues } from '../schemas/client.schema';
import type { Client } from '../types';

/**
 * Contrato del origen de datos. La UI solo conoce esta interfaz,
 * así puedes cambiar de mock a API real sin tocar componentes.
 */
export interface ClientsRepository {
  list(params: PageParams, signal?: AbortSignal): Promise<Paginated<Client>>;
  getById(id: string, signal?: AbortSignal): Promise<Client>;
  create(data: ClientFormValues): Promise<Client>;
  update(id: string, data: ClientFormValues): Promise<Client>;
  remove(id: string): Promise<void>;
}
