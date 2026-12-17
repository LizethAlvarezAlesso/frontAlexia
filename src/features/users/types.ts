/** Estados de `auth.users` en el backend. `deleted` es la baja lógica: no aparece en la lista. */
export type UserStatus = 'pending' | 'active' | 'suspended' | 'inactive' | 'deleted';

/** Estados que un administrador puede asignar desde la pantalla. */
export type ManageableUserStatus = 'active' | 'suspended' | 'inactive';

/** Persona con acceso a la plataforma. Distinta de `User`, que es quien tiene la sesión. */
export interface OrganizationUser {
  id: number;
  name: string;
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  /** Nombres de los roles vigentes. */
  roles: string[];
  status: UserStatus;
  /** ISO 8601; `null` si nunca ha entrado. */
  lastAccessAt: string | null;
}

/** Datos de identidad que se pueden editar. */
export interface UserFields {
  firstName: string;
  lastName: string;
  email: string;
  username: string;
}

/** Alta: la persona entra con una contraseña temporal y la cambia al iniciar sesión. */
export interface NewUserInput extends UserFields {
  temporaryPassword: string;
  /** Roles activos que se asignan al crearlo. Requiere `roles:assign`. */
  roleIds: number[];
}

/** Un rol que se puede elegir al editar a una persona. */
export interface AssignableRole {
  id: number;
  name: string;
}

/**
 * Roles de una persona para editarlos (`GET /permissions/users/{id}`). El backend dice qué puede
 * cambiar quien edita: solo roles activos con permisos que tiene; nunca los propios.
 */
export interface UserRoleAccess {
  /** `false` para la propia cuenta o un administrador global si quien edita no lo es. */
  editable: boolean;
  /** Roles activos que quien edita puede otorgar o quitar. */
  options: AssignableRole[];
  /** Roles asignados (vigentes o programados) que están entre las opciones. */
  assignedIds: number[];
  /** Roles asignados que quien edita no puede quitar: se conservan al guardar. */
  locked: AssignableRole[];
}
