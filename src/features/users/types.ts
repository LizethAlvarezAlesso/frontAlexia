/** Estados de `auth.users` en el backend. */
export type UserStatus = 'pending' | 'active' | 'suspended' | 'inactive';

/** Persona con acceso a la plataforma. Distinta de `User`, que es quien tiene la sesión. */
export interface OrganizationUser {
  id: string;
  name: string;
  email: string;
  /** Nombres de los roles vigentes. */
  roles: string[];
  status: UserStatus;
  /** ISO 8601; `null` si nunca ha entrado. */
  lastAccessAt: string | null;
}
