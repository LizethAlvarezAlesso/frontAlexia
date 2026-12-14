/** Contrato de paginación que deben respetar todos los endpoints de listado. */
export interface PageParams {
  page: number; // base 0
  pageSize: number;
  search?: string;
}

export interface Paginated<T> {
  items: T[];
  total: number;
}

/**
 * Cuerpo de error del backend: RFC 9457 Problem Details (`application/problem+json`).
 * `code` es el identificador estable con el que debe decidir el front; `detail` es texto técnico
 * en inglés (no mostrarlo tal cual al usuario); `requestId` sirve para que soporte encuentre el log.
 */
export interface ApiErrorBody {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
  code?: string;
  requestId?: string;
  /** Solo en errores de validación (400/422): un elemento por campo inválido. */
  errors?: { field: string; message: string }[];
}
