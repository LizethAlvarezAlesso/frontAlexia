import { ApiError } from '@shared/api';

/** Texto para la persona según el código del backend. Nunca se muestra `error.message`. */
export function userErrorMessage(error: unknown): string {
  const code = error instanceof ApiError ? error.code : undefined;
  switch (code) {
    case 'USER_ALREADY_EXISTS':
      return 'Ya hay una cuenta con ese correo o nombre de usuario, aunque esté eliminada. Usa otro.';
    case 'OWN_ACCOUNT_ACTION_FORBIDDEN':
      return 'No puedes hacer esto con tu propia cuenta. Pídeselo a otro administrador.';
    case 'USER_MORE_PRIVILEGED':
      return 'Esta persona tiene permisos que tú no tienes, así que no puedes administrarla.';
    case 'LAST_ADMINISTRATOR':
      return 'Es el último Administrador TI activo. Asigna el rol a otra persona antes de hacerlo.';
    case 'PASSWORD_POLICY_VIOLATION':
      return 'La contraseña temporal no es válida: usa al menos 12 caracteres, sin espacios al inicio ni al final.';
    case 'USER_CONCURRENT_CHANGE':
      return 'El usuario cambió mientras guardabas. Vuelve a intentarlo.';
    case 'USER_NOT_FOUND':
      return 'El usuario ya no existe. Actualiza la lista.';
    case 'ROLE_NOT_GRANTABLE':
      return 'Solo puedes asignar roles cuyos permisos también tienes. Quita ese rol o pídeselo a alguien con más acceso.';
    case 'ROLE_ASSIGNMENT_FORBIDDEN':
      return 'No tienes permiso para asignar roles. Crea el usuario sin roles.';
    case 'OWN_ACCESS_NOT_EDITABLE':
      return 'No puedes cambiar tus propios roles. Pídeselo a otro administrador.';
    case 'ACCESS_CONCURRENT_CHANGE':
      return 'El acceso de la persona cambió mientras guardabas. Vuelve a intentarlo.';
    case 'VALIDATION_FAILED':
      return 'Revisa los datos del usuario: hay campos que no son válidos o algún rol ya no está activo.';
    case 'ACCESS_DENIED':
      return 'No tienes permiso para hacer esto.';
    default:
      return 'No pudimos completar la acción. Inténtalo de nuevo en unos minutos.';
  }
}
