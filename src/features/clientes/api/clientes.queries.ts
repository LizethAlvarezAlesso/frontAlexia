import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { PageParams } from '@shared/api';
import { env } from '@shared/config';
import type { ClienteFormValues } from '../schemas/cliente.schema';
import { clientesHttp } from './clientes.http';
import { clientesMock } from './clientes.mock';
import type { ClientesRepository } from './clientes.repository';

/** Aquí se decide el origen de datos; el resto de la feature no se entera. */
const repo: ClientesRepository = env.useMocks ? clientesMock : clientesHttp;

/** Llaves centralizadas: evitan errores al invalidar caché. */
export const clientesKeys = {
  all: ['clientes'] as const,
  lists: () => [...clientesKeys.all, 'list'] as const,
  list: (params: PageParams) => [...clientesKeys.lists(), params] as const,
  detail: (id: string) => [...clientesKeys.all, 'detail', id] as const,
};

export function useClientes(params: PageParams) {
  return useQuery({
    queryKey: clientesKeys.list(params),
    queryFn: () => repo.list(params),
    placeholderData: keepPreviousData, // la tabla no parpadea al cambiar de página
  });
}

export function useCliente(id: string | undefined) {
  return useQuery({
    queryKey: clientesKeys.detail(id ?? ''),
    queryFn: () => repo.getById(id!),
    enabled: !!id,
  });
}

export function useCreateCliente() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: ClienteFormValues) => repo.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: clientesKeys.lists() }),
  });
}

export function useUpdateCliente() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: ClienteFormValues }) => repo.update(id, data),
    onSuccess: (cliente) => {
      qc.invalidateQueries({ queryKey: clientesKeys.lists() });
      qc.setQueryData(clientesKeys.detail(cliente.id), cliente);
    },
  });
}

export function useDeleteCliente() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => repo.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: clientesKeys.lists() }),
  });
}
