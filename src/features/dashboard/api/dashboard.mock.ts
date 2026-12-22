import { simulateLatency } from '@shared/api';
import type { ActivityItem } from '../types';
import type { DashboardRepository } from './dashboard.repository';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

const toDayKey = (date: Date) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((part) => String(part).padStart(2, '0')).join('-');

/** Determinista: el mismo día siempre vale lo mismo, sin importar el periodo elegido. */
function getDemoValue(date: Date): number {
  const dayNumber = Math.floor(date.getTime() / DAY);
  const isWeekend = date.getDay() === 0 || date.getDay() === 6;
  const wave = Math.sin(dayNumber / 5) * 18 + Math.sin(dayNumber * 2.4) * 11;
  return Math.max(4, Math.round((isWeekend ? 38 : 96) + wave));
}

const hoursAgo = (hours: number) => new Date(Date.now() - hours * HOUR).toISOString();

const createRecentActivity = (): ActivityItem[] => [
  {
    id: 'a1',
    type: 'user',
    title: 'Invitación aceptada',
    description: 'Una persona se unió al equipo de Producto.',
    occurredAt: hoursAgo(0.4),
    status: { label: 'Completado', tone: 'success' },
    action: { label: 'Ver usuarios', to: '/users', permission: 'users:read' },
  },
  {
    id: 'a2',
    type: 'application',
    title: 'Mantenimiento programado',
    description: 'El Centro de reportes tendrá una pausa breve esta noche.',
    occurredAt: hoursAgo(3),
    status: { label: 'Programado', tone: 'info' },
    action: { label: 'Ver aplicaciones', to: '/applications', permission: 'applications:read' },
  },
  {
    id: 'a3',
    type: 'security',
    title: 'Intentos de acceso fallidos',
    description: 'Se bloqueó temporalmente una cuenta por seguridad.',
    occurredAt: hoursAgo(9),
    status: { label: 'En revisión', tone: 'warning' },
  },
  {
    id: 'a4',
    type: 'system',
    title: 'Respaldo diario',
    description: 'La copia de seguridad terminó correctamente.',
    occurredAt: hoursAgo(27),
    status: { label: 'Completado', tone: 'success' },
  },
];

/** Datos de demostración (VITE_USE_MOCKS=true). La interfaz los identifica como tales. */
export const dashboardMock: DashboardRepository = {
  async getMetrics() {
    await simulateLatency();
    return {
      activeUsers: { value: 36, change: 8 },
      availableApplications: { value: 2 },
      activeProjects: { value: 12, change: -4 },
      aiAgents: { value: 5, change: 0 },
    };
  },
  async getActivity(period) {
    await simulateLatency();
    const today = new Date();
    return Array.from({ length: period }, (_, i) => {
      const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (period - 1 - i));
      return { date: toDayKey(date), value: getDemoValue(date) };
    });
  },
  async getRecentActivity() {
    await simulateLatency();
    return createRecentActivity();
  },
};
