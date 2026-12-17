import { ApiError } from '@shared/api';

const MESSAGES: Record<string, string> = {
  PERMISSION_ALREADY_EXISTS: 'Ese módulo ya tiene esa acción.',
  PERMISSION_IS_SYSTEM: 'Es un permiso de la plataforma: solo cambian su nombre y descripción.',
  PERMISSION_MODULE_NOT_PAGE: 'Los permisos pertenecen a módulos con pantalla, no a grupos.',
  PERMISSION_NOT_FOUND: 'El permiso ya no existe. Actualiza la lista.',
  PERMISSION_NOT_GRANTABLE: 'Solo puedes conceder o negar permisos que tú tienes.',
  ROLE_NOT_GRANTABLE: 'Solo puedes dar roles cuyos permisos tú tienes.',
  ROLE_IS_SYSTEM: 'Los permisos de un rol de la plataforma no cambian.',
  OWN_ACCESS_NOT_EDITABLE: 'Otra persona administradora debe cambiar tu acceso.',
  LAST_ADMINISTRATOR: 'Es el último Administrador TI: da el rol a alguien más primero.',
  USER_NOT_FOUND: 'La persona ya no existe.',
  EXCEPTION_NOT_FOUND: 'La excepción ya no existe. Actualiza la vista.',
  MODULE_NOT_FOUND: 'El módulo ya no existe.',
  ACCESS_CONCURRENT_CHANGE: 'Algo cambió mientras guardabas. Vuelve a intentarlo.',
  ROLE_CONCURRENT_CHANGE: 'El rol cambió mientras guardabas. Vuelve a intentarlo.',
  VALIDATION_FAILED: 'Revisa los datos: hay campos que no son válidos.',
  ACCESS_DENIED: 'No tienes permiso para hacer este cambio.',
};

/** Texto para la persona según el código del backend. Nunca se muestra `error.message`. */
export function permissionErrorMessage(error: unknown): string {
  const code = error instanceof ApiError ? error.code : undefined;
  return (code && MESSAGES[code]) ?? 'No se pudo guardar el cambio. Inténtalo de nuevo.';
}
