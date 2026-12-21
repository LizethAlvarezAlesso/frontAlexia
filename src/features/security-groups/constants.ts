import type { StatusTone } from '@shared/ui';
import type { GroupStatus } from './types';

/** Permisos globales del módulo (`admin.security_groups.*` en el backend). */
export const SECURITY_GROUP_PERMISSIONS = {
  /** `admin.security_groups.access` — ver el módulo; los delegados lo tienen sin `read`. */
  access: 'security_groups:access',
  read: 'security_groups:read',
  manage: 'security_groups:manage',
  delegate: 'security_groups:delegate',
} as const;

export const SECURITY_GROUPS_ROUTE = '/admin/security-groups';

export const GROUP_STATUSES: Record<GroupStatus, { label: string; tone: StatusTone }> = {
  active: { label: 'Activo', tone: 'success' },
  inactive: { label: 'Inactivo', tone: 'neutral' },
};

/** Mismas reglas que el backend (él es quien valida). */
export const GROUP_CODE_PATTERN = /^[a-z][a-z0-9]*(?:_[a-z0-9]+)*$/;
export const GROUP_CODE_MAX_LENGTH = 30;
export const CUSTOM_ROLE_CODE_MAX_LENGTH = 40;
export const GROUP_NAME_MAX_LENGTH = 80;
export const GROUP_DESCRIPTION_MAX_LENGTH = 300;
export const EXCEPTION_REASON_MIN_LENGTH = 3;
export const EXCEPTION_REASON_MAX_LENGTH = 300;
/** Máximo de elementos por página que acepta el backend. */
export const GROUP_PAGE_SIZE_MAX = 100;

/** Datos de una cuenta nueva (mismos límites que el backend; ver features/users). */
export const ACCOUNT_NAME_MAX_LENGTH = 100;
export const ACCOUNT_EMAIL_MAX_LENGTH = 254;
export const ACCOUNT_USERNAME_PATTERN = /^[a-z0-9._-]{3,64}$/;
export const TEMPORARY_PASSWORD_MIN_LENGTH = 12;
export const TEMPORARY_PASSWORD_MAX_LENGTH = 128;

export const GROUP_TABS = [
  { id: 'overview', label: 'Información general' },
  { id: 'members', label: 'Integrantes' },
  { id: 'admins', label: 'Administradores delegados' },
  { id: 'roles', label: 'Roles autorizados' },
  { id: 'permissions', label: 'Catálogo autorizado' },
  { id: 'custom-roles', label: 'Roles personalizados' },
  { id: 'audit', label: 'Auditoría' },
] as const;
export type GroupTab = (typeof GROUP_TABS)[number]['id'];

/**
 * Pestañas disponibles. «Catálogo autorizado» reúne roles y permisos (por eso `roles` no se
 * muestra aparte). Roles personalizados y auditoría llegan después.
 */
export const ENABLED_GROUP_TABS: readonly GroupTab[] = ['overview', 'members', 'admins', 'permissions'];

/** Etiquetas de las acciones que registra la auditoría del grupo. */
export const AUDIT_ACTIONS: Record<string, string> = {
  'security_group.created': 'Creó el grupo',
  'security_group.updated': 'Editó el grupo',
  'security_group.catalog_updated': 'Cambió el catálogo autorizado',
  'security_group.member_added': 'Incorporó a un integrante',
  'security_group.member_removed': 'Retiró a un integrante',
  'security_group.admin_set': 'Designó o renovó a un administrador delegado',
  'security_group.admin_removed': 'Revocó a un administrador delegado',
  'security_group.role_created': 'Creó un rol personalizado',
  'security_group.role_updated': 'Editó un rol personalizado',
  'security_group.member_roles_changed': 'Cambió los roles de un integrante',
  'security_group.member_exception_set': 'Definió una excepción individual',
  'security_group.member_exception_removed': 'Quitó una excepción individual',
};

export const ACCOUNT_STATUSES: Record<string, { label: string; tone: StatusTone }> = {
  ACTIVE: { label: 'Activa', tone: 'success' },
  PENDING: { label: 'Pendiente', tone: 'info' },
  SUSPENDED: { label: 'Suspendida', tone: 'warning' },
  INACTIVE: { label: 'Inactiva', tone: 'neutral' },
};
