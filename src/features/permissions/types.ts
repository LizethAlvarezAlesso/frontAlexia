/**
 * Un permiso es una acción sobre un módulo: `<módulo>.<acción>` (p. ej. `admin.users.create`,
 * «Usuarios › Crear»). Las personas lo obtienen por sus roles o por una excepción propia.
 */
export interface PermissionItem {
  id: number;
  code: string;
  name: string;
  action: string;
  description: string | null;
  isActive: boolean;
  /** Viene con la plataforma: solo cambian su nombre y descripción. */
  isSystem: boolean;
  moduleId: number;
  moduleCode: string;
  moduleName: string;
  /** Roles que lo incluyen. */
  roleCount: number;
  /** Personas con una excepción vigente o programada. */
  exceptionCount: number;
  updatedAt: string;
}

export interface MatrixRole {
  id: number;
  code: string;
  name: string;
  isSystem: boolean;
  isActive: boolean;
}

/** Qué roles tienen qué permisos. */
export interface RoleMatrix {
  roles: MatrixRole[];
  grants: { roleId: number; permissionId: number }[];
}

/** ALLOW concede el permiso aunque los roles no lo den; DENY lo bloquea y siempre gana. */
export type ExceptionEffect = 'ALLOW' | 'DENY';

export interface PermissionExceptionInfo {
  effect: ExceptionEffect;
  reason: string;
  validFrom: string;
  validUntil: string | null;
}

export interface AccessRole {
  id: number;
  code: string;
  name: string;
  isActive: boolean;
  isSystem: boolean;
  assigned: boolean;
  validFrom: string | null;
  validUntil: string | null;
  /** Quien edita tiene todos los permisos del rol y puede darlo. */
  grantable: boolean;
}

export interface AccessPermission {
  id: number;
  code: string;
  name: string;
  action: string;
  moduleId: number;
  moduleCode: string;
  moduleName: string;
  /** Roles vigentes de la persona que lo incluyen. */
  grantedByRoles: string[];
  exception: PermissionExceptionInfo | null;
  /** Resultado final, como lo decide el backend. */
  effective: boolean;
  /** Quien edita lo tiene y puede concederlo o negarlo. */
  grantable: boolean;
}

/** Acceso de una persona: sus roles, sus excepciones y el resultado. */
export interface UserAccess {
  user: { id: number; displayName: string; email: string; status: string };
  /** `false` si es la propia persona con sesión: otra debe cambiar su acceso. */
  editable: boolean;
  roles: AccessRole[];
  permissions: AccessPermission[];
}

export interface UserOption {
  id: number;
  name: string;
  email: string;
}
