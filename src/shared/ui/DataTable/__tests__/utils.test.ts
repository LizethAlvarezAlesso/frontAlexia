import { describe, expect, it } from 'vitest';
import type { ColumnDef, ColumnFilterConfig, FilterValue } from '../types/dataTable.types';
import { createTableFilter, filterRows, formatFilterValue, isEmptyFilterValue } from '../utils/filter.utils';
import { getLastPage, paginateRows, withCurrentPageSize } from '../utils/pagination.utils';
import { applyRowChange, defaultGetRowId, resolveRowChange } from '../utils/row.utils';
import { sortRows } from '../utils/sorting.utils';
import { toDayKey, toNumber } from '../utils/value.utils';

interface Row {
  id: number;
  value: unknown;
}

const toRows = (values: unknown[]): Row[] => values.map((value, i) => ({ id: i + 1, value }));
const valueColumn = (extra: Partial<ColumnDef<Row>> = {}) =>
  ({ id: 'value', header: 'Valor', accessorFn: (row: Row) => row.value, ...extra }) as ColumnDef<Row>;

function runFilter(values: unknown[], filter: ColumnFilterConfig<Row>, target: FilterValue): unknown[] {
  const column = valueColumn({ filter });
  const applied = createTableFilter(column, target);
  return filterRows(toRows(values), applied ? [applied] : [], [column]).map((row) => row.value);
}

function runSort(values: unknown[], direction: 'asc' | 'desc', extra?: Partial<ColumnDef<Row>>): unknown[] {
  return sortRows(toRows(values), [{ columnId: 'value', direction }], [valueColumn(extra)]).map((row) => row.value);
}

describe('filtros de texto', () => {
  const names = ['Ana López', 'LOPEZ Juan', 'Pedro', null, undefined, ''];

  it('ignora mayúsculas y acentos por defecto', () => {
    expect(runFilter(names, { type: 'text' }, 'lópez')).toEqual(['Ana López', 'LOPEZ Juan']);
  });

  it('respeta mayúsculas y acentos cuando se pide', () => {
    expect(runFilter(names, { type: 'text', caseSensitive: true }, 'LOPEZ')).toEqual(['LOPEZ Juan']);
    expect(runFilter(names, { type: 'text', accentSensitive: true }, 'lópez')).toEqual(['Ana López']);
  });

  it.each([
    ['equals', 'pedro', ['Pedro']],
    ['startsWith', 'lopez', ['LOPEZ Juan']],
    ['endsWith', 'lopez', ['Ana López']],
  ] as const)('soporta el operador %s', (operator, target, expected) => {
    expect(runFilter(names, { type: 'text', operator }, target)).toEqual(expected);
  });
});

describe('filtros numéricos', () => {
  const numbers = [5, '10', 15, null, '', 'abc'];

  it('compara números y textos numéricos, y descarta celdas vacías', () => {
    expect(runFilter(numbers, { type: 'number', operator: 'greaterThan' }, 5)).toEqual(['10', 15]);
    expect(runFilter(numbers, { type: 'number', operator: 'lessThanOrEqual' }, 10)).toEqual([5, '10']);
    expect(runFilter(numbers, { type: 'number' }, 10)).toEqual(['10']);
  });

  it('trata 0 como un valor de filtro válido', () => {
    expect(runFilter([0, 1, null], { type: 'number' }, 0)).toEqual([0]);
  });

  it('aplica rangos inclusivos con extremos abiertos', () => {
    expect(runFilter(numbers, { type: 'numberRange' }, { from: 5, to: 10 })).toEqual([5, '10']);
    expect(runFilter(numbers, { type: 'numberRange' }, { from: 10, to: null })).toEqual(['10', 15]);
  });
});

describe('filtros de opciones y booleanos', () => {
  it('filtra por una o varias opciones', () => {
    const options = [1, 2, 3].map((value) => ({ label: `Opción ${value}`, value }));
    expect(runFilter([1, 2, 3, null], { type: 'select', options }, 2)).toEqual([2]);
    expect(runFilter([1, 2, 3, null], { type: 'multiSelect', options }, [1, 3])).toEqual([1, 3]);
  });

  it('en celdas con arreglos basta con un elemento', () => {
    expect(runFilter([['a', 'b'], ['c']], { type: 'multiSelect', options: [] }, ['b'])).toEqual([['a', 'b']]);
  });

  it('distingue false de un valor ausente', () => {
    expect(runFilter([true, false, null], { type: 'boolean' }, false)).toEqual([false]);
  });
});

describe('filtros de fecha', () => {
  const localNoon = new Date(2024, 0, 15, 12);

  it('compara por día local sin importar el formato de la celda', () => {
    const values = ['2024-01-15', localNoon, localNoon.toISOString(), localNoon.getTime(), '2024-01-16', 'x', null];
    expect(runFilter(values, { type: 'date' }, '2024-01-15')).toEqual(values.slice(0, 4));
  });

  it('incluye ambos extremos del rango', () => {
    const values = ['2024-01-01', '2024-01-15', '2024-01-31', '2024-02-01'];
    expect(runFilter(values, { type: 'dateRange' }, { from: '2024-01-15', to: '2024-01-31' })).toEqual([
      '2024-01-15',
      '2024-01-31',
    ]);
  });

  it('no corre un día las fechas sin hora', () => {
    expect(toDayKey('2024-01-05')).toBe('2024-01-05');
    expect(toDayKey(new Date(2024, 0, 5, 23, 59))).toBe('2024-01-05');
  });
});

describe('filtros personalizados', () => {
  const custom = (extra: object): ColumnFilterConfig<Row> => ({ type: 'custom', render: () => null, ...extra });

  it('usa filterFn cuando existe', () => {
    const isEven = custom({ filterFn: ({ value }: { value: unknown }) => Number(value) % 2 === 0 });
    expect(runFilter([1, 2, 3, 4], isEven, 'pares')).toEqual([2, 4]);
  });

  it('deduce el operador a partir del valor', () => {
    expect(runFilter([1, 2, 3], custom({}), [1, 2])).toEqual([1, 2]);
    expect(runFilter([1, 2, 3], custom({}), { from: 2, to: null })).toEqual([2, 3]);
  });
});

describe('utilidades de filtros', () => {
  it('reconoce los valores que no filtran', () => {
    const empty: (FilterValue | null | undefined)[] = [undefined, null, '', '  ', [], { from: null, to: null }, NaN];
    expect(empty.every(isEmptyFilterValue)).toBe(true);
    expect([0, false, 'a', [1]].some(isEmptyFilterValue)).toBe(false);
  });

  it('devuelve el mismo arreglo si no hay filtros e ignora columnas inexistentes', () => {
    const rows = toRows([1, 2]);
    expect(filterRows(rows, [], [valueColumn()])).toBe(rows);
    const unknown = { columnId: 'otra', type: 'text', operator: 'contains', value: 'x' } as const;
    expect(filterRows(rows, [unknown], [valueColumn()])).toBe(rows);
  });

  it('describe el valor aplicado con etiquetas legibles', () => {
    const describeFilter = (config: ColumnFilterConfig<Row>, value: FilterValue) =>
      formatFilterValue(createTableFilter(valueColumn({ filter: config }), value)!, config);
    const options = [
      { label: 'Uno', value: 1 },
      { label: 'Dos', value: 2 },
    ];
    expect(describeFilter({ type: 'multiSelect', options }, [1, 2])).toBe('Uno, Dos');
    expect(describeFilter({ type: 'boolean' }, false)).toBe('No');
    expect(describeFilter({ type: 'numberRange' }, { from: 1, to: null })).toBe('≥ 1');
    expect(describeFilter({ type: 'number', operator: 'lessThan' }, 5)).toBe('< 5');
    expect(describeFilter({ type: 'date' }, '2024-01-05')).toContain('5');
  });
});

describe('ordenamiento', () => {
  it('ordena texto sin distinguir acentos ni mayúsculas, con números naturales', () => {
    expect(runSort(['b', 'Á', 'a2', 'a10', 'C'], 'asc')).toEqual(['Á', 'a2', 'a10', 'b', 'C']);
  });

  it('deja los vacíos al final en ambos sentidos', () => {
    expect(runSort([2, null, 10, undefined, 1], 'asc')).toEqual([1, 2, 10, null, undefined]);
    expect(runSort([2, null, 10, undefined, 1], 'desc')).toEqual([10, 2, 1, null, undefined]);
  });

  it('ordena fechas y textos numéricos según sortType', () => {
    const early = new Date(2023, 0, 1);
    const late = new Date(2024, 0, 1);
    expect(runSort([late, early], 'asc')).toEqual([early, late]);
    expect(runSort(['2024-02-01T00:00:00+06:00', '2024-01-31T20:00:00Z'], 'asc', { sortType: 'date' })).toEqual([
      '2024-02-01T00:00:00+06:00',
      '2024-01-31T20:00:00Z',
    ]);
    expect(runSort(['-5', '3', '-10'], 'asc', { sortType: 'number' })).toEqual(['-10', '-5', '3']);
  });

  it('usa el comparador personalizado y no muta el original', () => {
    const order = ['bajo', 'medio', 'alto'];
    const byPriority = { sortComparator: (a: Row, b: Row) => order.indexOf(String(a.value)) - order.indexOf(String(b.value)) };
    expect(runSort(['alto', 'bajo', 'medio'], 'desc', byPriority)).toEqual(['alto', 'medio', 'bajo']);

    const rows = Object.freeze(toRows([2, 1])) as Row[];
    expect(sortRows(rows, [{ columnId: 'value', direction: 'asc' }], [valueColumn()])).not.toBe(rows);
    expect(rows.map((row) => row.value)).toEqual([2, 1]);
  });

  it('resuelve empates con el siguiente criterio', () => {
    const rows = [
      { id: 1, value: 'a' },
      { id: 2, value: 'a' },
    ];
    const idColumn: ColumnDef<Row> = { id: 'id', accessorKey: 'id', header: 'Id' };
    const sorted = sortRows(
      rows,
      [
        { columnId: 'value', direction: 'asc' },
        { columnId: 'id', direction: 'desc' },
      ],
      [valueColumn(), idColumn],
    );
    expect(sorted.map((row) => row.id)).toEqual([2, 1]);
  });
});

describe('paginación', () => {
  it('calcula la última página y recorta las filas', () => {
    expect([0, 1, 10, 11].map((total) => getLastPage(total, 10))).toEqual([0, 0, 0, 1]);
    expect(paginateRows([1, 2, 3, 4, 5], 1, 2)).toEqual([3, 4]);
    expect(paginateRows([1, 2, 3], 0, -1)).toEqual([1, 2, 3]);
  });

  it('agrega el tamaño actual a las opciones si falta', () => {
    expect(withCurrentPageSize([10, 50], 25)).toEqual([10, 25, 50]);
    expect(withCurrentPageSize([10, 25], 25)).toEqual([10, 25]);
  });
});

describe('operaciones de fila', () => {
  const rows = Object.freeze([
    Object.freeze({ id: 1, value: 'a' }),
    Object.freeze({ id: 2, value: 'b' }),
  ]) as unknown as Row[];

  it('actualiza de forma inmutable y conserva las demás referencias', () => {
    const next = applyRowChange(rows, { type: 'update', id: 2, changes: { value: 'z' } });
    expect(next).toEqual([rows[0], { id: 2, value: 'z' }]);
    expect(next[0]).toBe(rows[0]);
    expect(rows[1].value).toBe('b');
  });

  it('devuelve la misma referencia si no hay cambios o el id no existe', () => {
    expect(applyRowChange(rows, { type: 'update', id: 2, changes: { value: 'b' } })).toBe(rows);
    expect(applyRowChange(rows, { type: 'remove', id: 99 })).toBe(rows);
  });

  it('una actualización parcial nunca cambia el id, pero aplica el resto', () => {
    const { rows: next, change } = resolveRowChange(
      rows,
      { type: 'update', id: 2, changes: { id: 7, value: 'z' } },
      defaultGetRowId,
    );
    expect(next[1]).toEqual({ id: 2, value: 'z' });
    expect(change).toEqual({ type: 'update', id: 2, changes: { value: 'z' } });
  });

  it('no genera duplicados al insertar ni al reemplazar', () => {
    expect(applyRowChange(rows, { type: 'insert', row: { id: 2, value: 'nuevo' } })).toEqual([
      rows[0],
      { id: 2, value: 'nuevo' },
    ]);
    expect(applyRowChange(rows, { type: 'replace', id: 1, row: { id: 2, value: 'x' } })).toBe(rows);
  });

  it('exige un identificador explícito cuando la fila no tiene id', () => {
    expect(() => defaultGetRowId({ clave: 1 })).toThrow(/getRowId/);
  });
});

it('toNumber no convierte textos vacíos en 0', () => {
  expect([toNumber(''), toNumber(' '), toNumber(null), toNumber('1.5')]).toEqual([null, null, null, 1.5]);
});
