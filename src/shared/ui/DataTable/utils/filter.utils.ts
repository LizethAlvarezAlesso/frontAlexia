import { formatDate } from '@shared/lib';
import type {
  ColumnDef,
  ColumnFilterConfig,
  FilterOperator,
  FilterOption,
  FilterValue,
  RangeValue,
  TableFilter,
  TextFilterConfig,
} from '../types/dataTable.types';
import { getCellValue } from './row.utils';
import { isBlank, isDayKey, toDate, toDayKey, toNumber } from './value.utils';

/* ------------------------------------------------------------------ */
/* Valores                                                             */
/* ------------------------------------------------------------------ */

export function isRangeValue(value: FilterValue | undefined): value is RangeValue {
  return typeof value === 'object' && !Array.isArray(value) && 'from' in value && 'to' in value;
}

/** `false` y `0` son valores válidos; solo se descartan los que no filtran nada. */
export function isEmptyFilterValue(value: FilterValue | null | undefined): boolean {
  if (value === null || value === undefined) return true;
  if (typeof value === 'string') return value.trim() === '';
  if (typeof value === 'number') return Number.isNaN(value);
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === 'object') return Object.values(value).every(isBlank);
  return false;
}

function getOperator<T>(config: ColumnFilterConfig<T>, value: FilterValue): FilterOperator {
  switch (config.type) {
    case 'text':
      return config.operator ?? 'contains';
    case 'number':
    case 'date':
      return config.operator ?? 'equals';
    case 'numberRange':
    case 'dateRange':
      return 'between';
    case 'multiSelect':
      return 'in';
    case 'select':
    case 'boolean':
      return 'equals';
    case 'custom':
      if (config.operator) return config.operator;
      if (Array.isArray(value)) return 'in';
      return isRangeValue(value) ? 'between' : 'equals';
  }
}

/** Filtro serializable para la columna, o `undefined` si el valor no filtra nada. */
export function createTableFilter<T>(column: ColumnDef<T>, value: FilterValue | undefined): TableFilter | undefined {
  if (!column.filter || value === undefined || isEmptyFilterValue(value)) return undefined;
  return {
    columnId: column.id,
    type: column.filter.type,
    operator: getOperator(column.filter, value),
    value: typeof value === 'string' ? value.trim() : value,
  };
}

export const isSameFilter = (a: TableFilter | undefined, b: TableFilter | undefined): boolean =>
  JSON.stringify(a) === JSON.stringify(b);

/* ------------------------------------------------------------------ */
/* Evaluación local                                                    */
/* ------------------------------------------------------------------ */

type TextOptions = Pick<TextFilterConfig<unknown>, 'caseSensitive' | 'accentSensitive'>;

export function normalizeText(value: unknown, { caseSensitive, accentSensitive }: TextOptions = {}): string {
  const text = isBlank(value) ? '' : String(value);
  const unaccented = accentSensitive ? text : text.normalize('NFD').replace(/\p{Diacritic}/gu, '');
  return caseSensitive ? unaccented : unaccented.toLowerCase();
}

type ValuePredicate = (value: unknown) => boolean;

function matchText(operator: FilterOperator, target: FilterValue, options?: TextOptions): ValuePredicate {
  const needle = normalizeText(target, options).trim();
  return (value) => {
    const text = normalizeText(value, options);
    switch (operator) {
      case 'startsWith':
        return text.startsWith(needle);
      case 'endsWith':
        return text.endsWith(needle);
      case 'equals':
        return text === needle;
      default:
        return text.includes(needle);
    }
  };
}

/** Comparación de valores ordenables. Las celdas vacías o no convertibles nunca coinciden. */
function matchComparable<V extends string | number>(
  operator: FilterOperator,
  target: FilterValue,
  parse: (raw: unknown) => V | null,
): ValuePredicate {
  const range = isRangeValue(target) ? { from: parse(target.from), to: parse(target.to) } : null;
  const bound = range ? null : parse(target);

  return (raw) => {
    const value = parse(raw);
    if (value === null) return false;
    if (range) return (range.from === null || value >= range.from) && (range.to === null || value <= range.to);
    if (bound === null) return false;
    switch (operator) {
      case 'greaterThan':
        return value > bound;
      case 'greaterThanOrEqual':
        return value >= bound;
      case 'lessThan':
        return value < bound;
      case 'lessThanOrEqual':
        return value <= bound;
      default:
        return value === bound;
    }
  };
}

/** Coincidencia exacta con alguna opción. Si la celda es un arreglo, basta con un elemento. */
function matchOptions(target: FilterValue): ValuePredicate {
  // Como texto: un filtro leído de la URL llega como "1" aunque la celda tenga 1.
  const accepted = new Set((Array.isArray(target) ? target : [target]).map(String));
  const matches = (value: unknown) => !isBlank(value) && accepted.has(String(value));
  return (value) => (Array.isArray(value) ? value.some(matches) : matches(value));
}

function matchCustom(operator: FilterOperator, target: FilterValue): ValuePredicate {
  switch (operator) {
    case 'contains':
    case 'startsWith':
    case 'endsWith':
      return matchText(operator, target);
    case 'equals':
    case 'in':
      return matchOptions(target);
    default: {
      const sample = isRangeValue(target) ? (target.from ?? target.to) : target;
      return isDayKey(sample)
        ? matchComparable(operator, target, toDayKey)
        : matchComparable(operator, target, toNumber);
    }
  }
}

function createValuePredicate<T>(filter: TableFilter, config: ColumnFilterConfig<T> | undefined): ValuePredicate {
  const { type, operator, value } = filter;
  switch (type) {
    case 'text':
      return matchText(operator, value, config?.type === 'text' ? config : undefined);
    case 'number':
    case 'numberRange':
      return matchComparable(operator, value, toNumber);
    case 'date':
    case 'dateRange':
      return matchComparable(operator, value, toDayKey);
    case 'select':
    case 'multiSelect':
    case 'boolean':
      return matchOptions(value);
    case 'custom':
      return matchCustom(operator, value);
  }
}

/** Filas que cumplen TODOS los filtros. Los filtros de columnas inexistentes se ignoran. */
export function filterRows<T>(rows: T[], filters: TableFilter[], columns: ColumnDef<T>[]): T[] {
  const predicates = filters.flatMap((filter) => {
    const column = columns.find(({ id }) => id === filter.columnId);
    if (!column || isEmptyFilterValue(filter.value)) return [];
    const config = column.filter || undefined;
    const filterFn = config?.filterFn;
    if (filterFn) return [(row: T) => filterFn({ row, value: getCellValue(row, column), filter })];
    const matches = createValuePredicate(filter, config);
    return [(row: T) => matches(getCellValue(row, column))];
  });
  return predicates.length === 0 ? rows : rows.filter((row) => predicates.every((matches) => matches(row)));
}

/* ------------------------------------------------------------------ */
/* Presentación                                                        */
/* ------------------------------------------------------------------ */

export function getBooleanOptions(config: { trueLabel?: string; falseLabel?: string }): FilterOption[] {
  return [
    { label: config.trueLabel ?? 'Sí', value: true },
    { label: config.falseLabel ?? 'No', value: false },
  ];
}

const OPERATOR_PREFIX: Partial<Record<FilterOperator, string>> = {
  greaterThan: '> ',
  greaterThanOrEqual: '≥ ',
  lessThan: '< ',
  lessThanOrEqual: '≤ ',
};

function formatPrimitive(value: unknown): string {
  const date = isDayKey(value) ? toDate(value) : null;
  return date ? formatDate(date) : String(value);
}

function getFilterOptions<T>(config: ColumnFilterConfig<T> | undefined): readonly FilterOption[] {
  switch (config?.type) {
    case 'select':
    case 'multiSelect':
      return config.options;
    case 'boolean':
      return getBooleanOptions(config);
    default:
      return [];
  }
}

/** Texto del valor aplicado, para los chips. */
export function formatFilterValue<T>(filter: TableFilter, config: ColumnFilterConfig<T> | undefined): string {
  const { value, operator } = filter;
  if (config?.type === 'custom' && config.formatValue) return config.formatValue(value);

  const options = getFilterOptions(config);
  const labelOf = (item: unknown) =>
    options.find((option) => String(option.value) === String(item))?.label ?? formatPrimitive(item);

  if (Array.isArray(value)) return value.map(labelOf).join(', ');
  if (isRangeValue(value)) {
    if (isBlank(value.from)) return `≤ ${formatPrimitive(value.to)}`;
    if (isBlank(value.to)) return `≥ ${formatPrimitive(value.from)}`;
    return `${formatPrimitive(value.from)} – ${formatPrimitive(value.to)}`;
  }
  if (typeof value === 'object') {
    return Object.values(value)
      .filter((item) => !isBlank(item))
      .map(formatPrimitive)
      .join(', ');
  }
  return `${OPERATOR_PREFIX[operator] ?? ''}${labelOf(value)}`;
}

/**
 * Separa el filtro de texto de una columna que el API recibe como búsqueda general (`search`) del
 * resto de filtros. Así una búsqueda por varios campos (nombre o código, nombre o correo…) vive en
 * el encabezado de su columna sin perder alcance ni duplicar estado.
 */
export function extractSearchFilter(
  filters: readonly TableFilter[],
  columnId: string,
): { search: string; filters: TableFilter[] } {
  const value = filters.find((filter) => filter.columnId === columnId)?.value;
  return {
    search: typeof value === 'string' ? value : '',
    filters: filters.filter((filter) => filter.columnId !== columnId),
  };
}
