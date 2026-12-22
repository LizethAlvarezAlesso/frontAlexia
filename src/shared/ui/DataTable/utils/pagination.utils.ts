import type { DataTableProps } from '../types/dataTable.types';

type PageSizeOptions = NonNullable<DataTableProps<unknown>['rowsPerPageOptions']>;

/** Un tamaño de página menor o igual a cero (convención de MUI: `-1`) muestra todo. */
const isShowAll = (pageSize: number) => pageSize <= 0;

/** Última página válida, base 0. */
export function getLastPage(totalRows: number, pageSize: number): number {
  return isShowAll(pageSize) ? 0 : Math.max(0, Math.ceil(totalRows / pageSize) - 1);
}

export function paginateRows<T>(rows: T[], page: number, pageSize: number): T[] {
  return isShowAll(pageSize) ? rows : rows.slice(page * pageSize, (page + 1) * pageSize);
}

/** Incluye el tamaño actual entre las opciones; si faltara, el selector quedaría sin valor. */
export function withCurrentPageSize(options: PageSizeOptions, pageSize: number): PageSizeOptions {
  const valueOf = (option: PageSizeOptions[number]) => (typeof option === 'number' ? option : option.value);
  if (options.some((option) => valueOf(option) === pageSize)) return options;
  if (isShowAll(pageSize)) return [...options, { label: 'Todos', value: pageSize }];

  const position = options.findIndex((option) => isShowAll(valueOf(option)) || valueOf(option) > pageSize);
  const index = position === -1 ? options.length : position;
  return [...options.slice(0, index), pageSize, ...options.slice(index)];
}
