import { simulateLatency } from '@shared/api';
import type { Application } from '../types';
import type { ApplicationsRepository } from './applications.repository';

/** Catálogo de demostración: solo se pueden abrir los módulos que existen en este proyecto. */
const applications: Application[] = [
  {
    id: 'clients',
    name: 'Clientes',
    description: 'Consulta y administra la cartera de clientes.',
    category: 'management',
    status: 'available',
    href: '/clients',
    requiredPermissions: ['clients:read'],
  },
  {
    id: 'users',
    name: 'Usuarios',
    description: 'Consulta las personas con acceso a la organización.',
    category: 'administration',
    status: 'available',
    href: '/users',
    requiredPermissions: ['users:read'],
  },
  {
    id: 'reports',
    name: 'Centro de reportes',
    description: 'Reportes operativos listos para compartir.',
    category: 'reports',
    status: 'maintenance',
    requiredPermissions: ['reports:read'],
  },
  {
    id: 'power-bi',
    name: 'Tableros de Power BI',
    description: 'Indicadores de negocio publicados por tu equipo.',
    category: 'business-intelligence',
    status: 'coming-soon',
    requiredPermissions: ['analytics:read'],
  },
  {
    id: 'ai-agents',
    name: 'Agentes de IA',
    description: 'Asistentes que automatizan tareas repetitivas.',
    category: 'ai',
    status: 'coming-soon',
    requiredPermissions: ['ai-agents:read'],
  },
];

export const applicationsMock: ApplicationsRepository = {
  async list() {
    await simulateLatency();
    return applications;
  },
};
