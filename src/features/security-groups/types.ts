/**
 * Grupos de seguridad (ADR-015 de backAlexia). Un grupo es opcional y no representa ninguna
 * estructura organizacional: solo delimita qué roles y permisos pueden delegarse.
 * Todos los identificadores son numéricos; las fechas llegan como ISO 8601.
 */

/** Lo que la persona con sesión puede hacer con un grupo, según el backend. */
export interface GroupCapabilities {
  /** Editar el grupo, su catálogo y sus integrantes (TI). */
  canManage: boolean;
  /** Designar o revocar administradores delegados (TI). */
  canDelegate: boolean;
  /** Roles personalizados y accesos de los integrantes (TI o delegado del grupo). */
  canAdminister: boolean;
  /** Crear, cambiar o quitar una excepción DENY (solo administradores globales). */
  canSetDeny: boolean;
}

export type GroupStatus = 'active' | 'inactive';

export interface SecurityGroup {
  id: number;
  code: string;
  name: string;
  description: string | null;
  isActive: boolean;
  memberCount: number;
  adminCount: number;
  createdAt: string;
  updatedAt: string;
  /** La persona con sesión es administradora delegada vigente del grupo. */
  administeredByMe: boolean;
  capabilities: GroupCapabilities;
}

export interface GroupMember {
  userId: number;
  displayName: string;
  username: string | null;
  email: string;
  /** Estado de la cuenta global (ACTIVE, SUSPENDED…). */
  status: string;
  addedAt: string;
  /** Roles que tiene dentro de este grupo. */
  roleIds: number[];
}

export interface GroupAdmin {
  userId: number;
  displayName: string;
  email: string;
  status: string;
  validFrom: string;
  validUntil: string | null;
}

export interface ModuleRef {
  code: string;
  name: string;
}

export interface CatalogPermission {
  id: number;
  code: string;
  name: string;
  moduleCode: string;
  moduleName: string;
  /** El módulo y sus ancestros, desde la raíz. */
  modulePath: ModuleRef[];
}

export interface CatalogRole {
  id: number;
  code: string;
  name: string;
  isActive: boolean;
  /** Rol personalizado de este grupo. */
  isCustom: boolean;
  permissionIds: number[];
}

/** Lo que TI autoriza a delegar en el grupo. */
export interface GroupCatalog {
  roles: CatalogRole[];
  permissions: CatalogPermission[];
}

/** Lo que cualquier catálogo puede contener (para que TI lo edite). */
export interface CatalogOptions {
  roles: Omit<CatalogRole, 'isCustom'>[];
  permissions: CatalogPermission[];
}

export interface CustomRole {
  id: number;
  /** Código definitivo, con el prefijo del grupo que pone el backend. */
  code: string;
  name: string;
  description: string | null;
  isActive: boolean;
  permissionIds: number[];
  userCount: number;
}

export type ExceptionEffect = 'ALLOW' | 'DENY';

export interface GroupException {
  permissionId: number;
  effect: ExceptionEffect;
  reason: string;
  validFrom: string;
  validUntil: string | null;
}

export interface MemberAccess {
  member: GroupMember;
  roles: { roleId: number; validFrom: string; validUntil: string | null }[];
  exceptions: GroupException[];
}

/** Cómo queda un permiso del catálogo para un integrante; `effective` lo calcula PostgreSQL. */
export interface MemberPermissionState {
  permissionId: number;
  effective: boolean;
  /** Roles de este grupo que lo otorgan. */
  roleIds: number[];
  exception: ExceptionEffect | null;
  /** Lo tiene por otra vía (global u otro grupo); el detalle no se muestra. */
  grantedOutsideGroup: boolean;
  /** El grupo lo otorga, pero algo fuera del grupo lo bloquea. */
  blockedOutsideGroup: boolean;
}

export interface GroupAuditEntry {
  id: number;
  action: string;
  actor: { userId: number; displayName: string } | null;
  subject: { userId: number; displayName: string } | null;
  createdAt: string;
}

/** Persona elegible para incorporarse a un grupo (búsqueda en el directorio global). */
export interface UserCandidate {
  id: number;
  name: string;
  email: string;
  username: string;
}
