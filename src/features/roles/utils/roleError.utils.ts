import { ApiError } from '@shared/api';

/** Texto para la persona según el código del backend. Nunca se muestra `error.message`. */
export function roleErrorMessage(error: unknown, action: 'save' | 'delete'): string {
  const code = error instanceof ApiError ? error.code : undefined;
  switch (code) {
    case 'ROLE_ALREADY_EXISTS':
      return 'Ya existe un rol con ese código. Elige otro.';
    case 'ROLE_IN_USE':
      return 'Hay personas con este rol. Quítaselo o desactívalo en lugar de eliminarlo.';
    case 'ROLE_IS_SYSTEM':
      return 'Es un rol de la plataforma: solo cambian su nombre y descripción.';
    case 'PERMISSION_NOT_GRANTABLE':
      return 'Solo puedes otorgar permisos que tú tienes.';
    case 'ROLE_CONCURRENT_CHANGE':
      return 'El rol cambió mientras guardabas. Vuelve a intentarlo.';
    case 'ROLE_NOT_FOUND':
      return 'El rol ya no existe. Actualiza la lista.';
    case 'VALIDATION_FAILED':
      return 'Revisa los datos del rol: hay campos que no son válidos.';
    case 'ACCESS_DENIED':
      return 'No tienes permiso para administrar roles.';
    default:
      return action === 'save'
        ? 'No se pudo guardar el rol. Inténtalo de nuevo.'
        : 'No se pudo eliminar el rol. Inténtalo de nuevo.';
  }
}
