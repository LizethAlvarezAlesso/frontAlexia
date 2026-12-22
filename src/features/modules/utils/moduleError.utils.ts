import { ApiError } from '@shared/api';

/** Texto para la persona según el código del backend. Nunca se muestra `error.message`. */
export function moduleErrorMessage(error: unknown, action: 'save' | 'delete'): string {
  const code = error instanceof ApiError ? error.code : undefined;
  switch (code) {
    case 'MODULE_ALREADY_EXISTS':
      return 'Ya existe un módulo con esa ruta. Cambia la ruta o el módulo padre.';
    case 'MODULE_HAS_CHILDREN':
      return 'Este módulo padre tiene módulos dentro. Muévelos o elimínalos primero.';
    case 'MODULE_IS_SYSTEM':
      return 'Es un módulo de la plataforma: solo cambian su nombre, descripción, icono y orden.';
    case 'MODULE_CONCURRENT_CHANGE':
      return 'Alguien cambió el catálogo al mismo tiempo. Vuelve a intentarlo.';
    case 'MODULE_NOT_FOUND':
      return 'El módulo ya no existe. Actualiza la lista.';
    case 'VALIDATION_FAILED':
      return 'Revisa los datos del módulo: hay campos que no son válidos.';
    case 'ACCESS_DENIED':
      return 'No tienes permiso para administrar módulos.';
    default:
      return action === 'save'
        ? 'No se pudo guardar el módulo. Inténtalo de nuevo.'
        : 'No se pudo eliminar el módulo. Inténtalo de nuevo.';
  }
}
