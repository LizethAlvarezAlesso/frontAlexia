import type { FilterValue } from '../types/dataTable.types';

/** Contrato común de los controles de filtro. */
export interface FilterControlProps<Config> {
  config: Config;
  /** Título de la columna, para el nombre accesible. */
  label: string;
  value: FilterValue | undefined;
  /** Texto visible sin valor (encabezado inteligente: el nombre de la columna). Sobrescribe el de la configuración. */
  placeholder?: string;
  /** `undefined` elimina el filtro. */
  onChange: (value: FilterValue | undefined) => void;
}
