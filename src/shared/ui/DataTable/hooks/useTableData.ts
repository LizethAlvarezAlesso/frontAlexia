import { env } from '@shared/config';
import type { DataTableProps, RowChange, RowId } from '../types/dataTable.types';
import { resolveRowChange } from '../utils/row.utils';
import { useControllableState } from './useControllableState';
import { useStableCallback } from './useStableCallback';

const EMPTY_ROWS: never[] = [];

type TableDataOptions<T> = Pick<DataTableProps<T>, 'data' | 'defaultData' | 'onDataChange'> & {
  getRowId: (row: T) => RowId;
};

function warn(message: string) {
  if (env.isDev) console.warn(`DataTable: ${message}.`);
}

/** Fuente de las filas y operaciones inmutables sobre ellas. Nunca hace peticiones. */
export function useTableData<T>({ data, defaultData = EMPTY_ROWS, onDataChange, getRowId }: TableDataOptions<T>) {
  const { value, isControlled, get, set } = useControllableState<T[], [RowChange<T>]>({
    value: data,
    defaultValue: defaultData,
    onChange: onDataChange,
  });

  /** Devuelve `true` si la operación se aplicó (o se notificó al padre). */
  const applyChange = useStableCallback((requested: RowChange<T>): boolean => {
    if (isControlled && !onDataChange) {
      warn('con `data` controlado, las operaciones por fila requieren `onDataChange`');
      return false;
    }
    const current = get();
    const { rows, change, warning } = resolveRowChange(current, requested, getRowId);
    if (warning) warn(warning);
    if (rows === current) return false;
    set(rows, change);
    return true;
  });

  return { rows: value, getRows: get, applyChange };
}
