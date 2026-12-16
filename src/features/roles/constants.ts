import type { StatusTone } from '@shared/ui';
import type { RoleStatus } from './types';

export const ROLE_STATUSES: Record<RoleStatus, { label: string; tone: StatusTone }> = {
  active: { label: 'Activo', tone: 'success' },
  inactive: { label: 'Inactivo', tone: 'neutral' },
};

/** Mismas reglas que el backend (él es quien valida). */
export const ROLE_CODE_PATTERN = /^[a-z][a-z0-9]*(?:_[a-z0-9]+)*$/;
export const ROLE_CODE_MAX_LENGTH = 50;
export const ROLE_NAME_MAX_LENGTH = 80;
export const ROLE_DESCRIPTION_MAX_LENGTH = 300;

/** Permisos de roles (`admin.roles.*` en el backend). */
export const ROLE_PERMISSIONS = { read: 'roles:read', manage: 'roles:manage' } as const;
