import { simulateLatency } from '@shared/api';
import type { Cliente } from '../types';
import type { ClientesRepository } from './clientes.repository';

const nombres = [
  'Ana López', 'Carlos Ramírez', 'María Hernández', 'José García', 'Laura Martínez',
  'Diego Torres', 'Sofía Flores', 'Miguel Sánchez', 'Valeria Cruz', 'Jorge Morales',
  'Fernanda Reyes', 'Ricardo Ortiz', 'Daniela Gutiérrez', 'Alejandro Ruiz', 'Paola Díaz',
];
const estatus: Cliente['estatus'][] = ['prospecto', 'activo', 'inactivo'];
const normalize = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

let db: Cliente[] = nombres.map((nombre, i) => ({
  id: crypto.randomUUID(),
  nombre,
  email: `${normalize(nombre.split(' ')[0])}${i}@ejemplo.com`,
  telefono: `442 ${String(1000000 + i * 7919).slice(0, 3)} ${String(1000 + i * 37).slice(0, 4)}`,
  estatus: estatus[i % 3],
  creadoEn: new Date(Date.now() - i * 86_400_000 * 3).toISOString(),
}));

/** Repositorio en memoria para desarrollar sin backend (VITE_USE_MOCKS=true). */
export const clientesMock: ClientesRepository = {
  async list({ page, pageSize, search }) {
    await simulateLatency();
    const q = normalize(search ?? '');
    const filtered = q
      ? db.filter((c) => normalize(c.nombre).includes(q) || normalize(c.email).includes(q))
      : db;
    return { items: filtered.slice(page * pageSize, (page + 1) * pageSize), total: filtered.length };
  },
  async getById(id) {
    await simulateLatency();
    const found = db.find((c) => c.id === id);
    if (!found) throw new Error('Cliente no encontrado');
    return found;
  },
  async create(data) {
    await simulateLatency();
    const nuevo: Cliente = { ...data, id: crypto.randomUUID(), creadoEn: new Date().toISOString() };
    db = [nuevo, ...db];
    return nuevo;
  },
  async update(id, data) {
    await simulateLatency();
    const current = db.find((c) => c.id === id);
    if (!current) throw new Error('Cliente no encontrado');
    const updated = { ...current, ...data };
    db = db.map((c) => (c.id === id ? updated : c));
    return updated;
  },
  async remove(id) {
    await simulateLatency();
    db = db.filter((c) => c.id !== id);
  },
};
