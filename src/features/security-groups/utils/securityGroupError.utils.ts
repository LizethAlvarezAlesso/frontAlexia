import { ApiError } from '@shared/api';

/** Texto para la persona según el código del backend. Nunca se muestra `error.message`. */
const MESSAGES: Record<string, string> = {
  SECURITY_GROUP_ALREADY_EXISTS: 'Ya existe un grupo con ese código. Elige otro.',
  ROLE_ALREADY_EXISTS: 'Ya existe un rol con ese código en el grupo. Elige otro.',
  SECURITY_GROUP_CONCURRENT_CHANGE: 'El grupo cambió mientras guardabas. Vuelve a intentarlo.',
  SECURITY_GROUP_CODE_IMMUTABLE: 'El código del grupo no se puede cambiar.',
  SECURITY_GROUP_NOT_FOUND: 'El grupo ya no existe.',
  GROUP_ADMIN_NOT_MEMBER: 'Primero incorpora a la persona como integrante del grupo.',
  GROUP_ADMIN_NOT_FOUND: 'La persona ya no administra el grupo.',
  MEMBER_NOT_FOUND: 'La persona ya no es integrante del grupo.',
  USER_NOT_FOUND: 'La persona no existe o fue eliminada.',
  ROLE_NOT_FOUND: 'El rol ya no existe en el grupo.',
  PERMISSION_NOT_IN_CATALOG: 'El permiso no está autorizado en el catálogo del grupo.',
  EXCEPTION_NOT_FOUND: 'La excepción ya no existe.',
  OWN_ACCESS_NOT_EDITABLE: 'No puedes cambiar tu propio acceso: lo debe hacer otra persona administradora.',
  GLOBAL_ADMINISTRATOR_REQUIRED: 'Solo un Administrador TI puede hacer este cambio.',
  MEMBER_ACCOUNT_NOT_CREATED: 'No se pudo crear la cuenta con esos datos. Pide apoyo a TI.',
  USER_ALREADY_EXISTS: 'Ya existe una cuenta con ese correo o nombre de usuario.',
  DELEGATE_CANNOT_REMOVE_SELF: 'No puedes retirarte a ti misma del grupo: pídeselo a TI.',
  DELEGATE_CANNOT_REMOVE_ADMINISTRATOR: 'Solo TI retira del grupo a otra persona que lo administra.',
  ACCESS_DENIED: 'No tienes permiso para hacer esta operación en este grupo.',
  VALIDATION_FAILED: 'Revisa los datos: hay campos que no son válidos.',
};

export function securityGroupErrorMessage(error: unknown, fallback = 'No se pudo completar la operación. Inténtalo de nuevo.'): string {
  const code = error instanceof ApiError ? error.code : undefined;
  return (code && MESSAGES[code]) ?? fallback;
}


export const isForbidden = (error: unknown) => error instanceof ApiError && error.status === 403;
export const isNotFound = (error: unknown) => error instanceof ApiError && error.status === 404;
