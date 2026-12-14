import type { PageParams, Paginated } from '@shared/api';
import type { ClienteFormValues } from '../schemas/cliente.schema';
import type { Cliente } from '../types';

/**
 * Contrato del origen de datos. La UI solo conoce esta interfaz,
 * así puedes cambiar de mock a API real sin tocar componentes.
 */
export interface ClientesRepository {
  list(params: PageParams): Promise<Paginated<Cliente>>;
  getById(id: string): Promise<Cliente>;
  create(data: ClienteFormValues): Promise<Cliente>;
  update(id: string, data: ClienteFormValues): Promise<Cliente>;
  remove(id: string): Promise<void>;
}
