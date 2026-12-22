/** Código de permiso del backend: `recurso:acción`, p. ej. `users:read`. */
export type Permission = `${string}:${string}`;

/** Exige TODOS los permisos indicados. Sin requisitos, el acceso es libre. */
export function hasPermissions(granted: readonly Permission[], required: readonly Permission[] = []): boolean {
  return required.every((permission) => granted.includes(permission));
}
