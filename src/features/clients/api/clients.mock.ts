import { ApiError, simulateLatency } from '@shared/api';
import { normalizeText } from '@shared/lib';
import type { Client, ClientStatus } from '../types';
import type { ClientsRepository } from './clients.repository';

const NAMES = [
  'Ana López', 'Carlos Ramírez', 'María Hernández', 'José García', 'Laura Martínez',
  'Diego Torres', 'Sofía Flores', 'Miguel Sánchez', 'Valeria Cruz', 'Jorge Morales',
  'Fernanda Reyes', 'Ricardo Ortiz', 'Daniela Gutiérrez', 'Alejandro Ruiz', 'Paola Díaz',
];
const STATUSES: ClientStatus[] = ['prospect', 'active', 'inactive'];

let clients: Client[] = NAMES.map((name, i) => ({
  id: crypto.randomUUID(),
  name,
  email: `${normalizeText(name.split(' ')[0])}${i}@ejemplo.com`,
  phone: `442 ${String(1000000 + i * 7919).slice(0, 3)} ${String(1000 + i * 37).slice(0, 4)}`,
  status: STATUSES[i % 3],
  createdAt: new Date(Date.now() - i * 86_400_000 * 3).toISOString(),
}));

function findClient(id: string): Client {
  const client = clients.find((item) => item.id === id);
  if (!client) throw new ApiError(404, 'Client not found');
  return client;
}

/** Repositorio en memoria para desarrollar sin backend (VITE_USE_MOCKS=true). */
export const clientsMock: ClientsRepository = {
  async list({ page, pageSize, search }) {
    await simulateLatency();
    const query = normalizeText(search ?? '');
    const found = clients.filter((client) => normalizeText(`${client.name} ${client.email}`).includes(query));
    return { items: found.slice(page * pageSize, (page + 1) * pageSize), total: found.length };
  },
  async getById(id) {
    await simulateLatency();
    return findClient(id);
  },
  async create(data) {
    await simulateLatency();
    const created: Client = { ...data, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
    clients = [created, ...clients];
    return created;
  },
  async update(id, data) {
    await simulateLatency();
    const updated = { ...findClient(id), ...data };
    clients = clients.map((client) => (client.id === id ? updated : client));
    return updated;
  },
  async remove(id) {
    await simulateLatency();
    clients = clients.filter((client) => client.id !== id);
  },
};
