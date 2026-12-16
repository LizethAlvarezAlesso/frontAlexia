import type { StatusTone } from '@shared/ui';
import type { UserStatus } from './types';

export const USER_STATUSES: Record<UserStatus, { label: string; tone: StatusTone }> = {
  active: { label: 'Activo', tone: 'success' },
  pending: { label: 'Pendiente', tone: 'warning' },
  suspended: { label: 'Suspendido', tone: 'error' },
  inactive: { label: 'Inactivo', tone: 'neutral' },
};
