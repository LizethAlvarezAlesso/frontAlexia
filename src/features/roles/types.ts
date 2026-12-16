/** Un rol: conjunto de permisos con nombre (`iam.roles`). El código decide con permisos, no con roles. */
export interface Role {
  id: string;
  /** Identificador estable; no cambia después de crear el rol. */
  code: string;
  name: string;
  description: string | null;
  /** Viene con la plataforma: solo cambian su nombre y descripción. */
  isSystem: boolean;
  isActive: boolean;
  permissionCount: number;
  /** Personas con el rol asignado (vigente o programado). */
  userCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface RoleDetail extends Role {
  permissionIds: string[];
}

export type RoleStatus = 'active' | 'inactive';

/** Un permiso que se puede poner en un rol, con el módulo al que pertenece. */
export interface PermissionOption {
  id: string;
  code: string;
  name: string;
  action: string;
  moduleId: string;
  moduleCode: string;
  moduleName: string;
  /** La persona con sesión lo tiene y por eso puede otorgarlo. */
  grantable: boolean;
}
