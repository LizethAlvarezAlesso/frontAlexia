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

/** Forma esperada del cuerpo de error que devuelve el backend. */
export interface ApiErrorBody {
  code?: string;
  message?: string;
  fields?: Record<string, string>;
}
