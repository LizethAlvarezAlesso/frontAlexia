import { useCallback, useState } from 'react';
import type {
  ColumnVisibility,
  DataTableDensity,
  DataTablePreferences,
  DataTableProps,
} from '../types/dataTable.types';

/** Prefijo de las claves en `localStorage`. Solo preferencias visuales, nunca datos. */
export const PREFERENCES_KEY_PREFIX = 'alexia:data-table:';

const DENSITIES: readonly DataTableDensity[] = ['compact', 'normal', 'comfortable'];

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isDensity = (value: unknown): value is DataTableDensity =>
  typeof value === 'string' && (DENSITIES as readonly string[]).includes(value);

/** Lo guardado puede venir de otra versión o haber sido alterado: se valida campo por campo. */
export function parsePreferences(raw: unknown, columnIds: ReadonlySet<string>): DataTablePreferences {
  if (!isRecord(raw)) return {};
  const preferences: DataTablePreferences = {};
  if (isDensity(raw.density)) preferences.density = raw.density;
  if (isRecord(raw.columnVisibility)) {
    const visibility: ColumnVisibility = {};
    for (const [id, visible] of Object.entries(raw.columnVisibility)) {
      if (columnIds.has(id) && typeof visible === 'boolean') visibility[id] = visible;
    }
    preferences.columnVisibility = visibility;
  }
  return preferences;
}

function readPreferences(key: string, columnIds: ReadonlySet<string>): DataTablePreferences {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? {} : parsePreferences(JSON.parse(raw), columnIds);
  } catch {
    return {};
  }
}

function writePreferences(key: string, patch: DataTablePreferences) {
  try {
    const raw = localStorage.getItem(key);
    const current: unknown = raw === null ? {} : JSON.parse(raw);
    localStorage.setItem(key, JSON.stringify({ ...(isRecord(current) ? current : {}), ...patch }));
  } catch {
    /* almacenamiento no disponible o lleno: la preferencia dura lo que dure la página */
  }
}

type PreferencesOptions<T> = Pick<DataTableProps<T>, 'tableId' | 'persistPreferences' | 'columns'>;

/**
 * Lee una sola vez, al montar, las preferencias guardadas para `tableId` y devuelve funciones para
 * guardar los cambios. Sin `tableId` o sin `persistPreferences` no toca el almacenamiento.
 */
export function useTablePreferences<T>({ tableId, persistPreferences = false, columns }: PreferencesOptions<T>) {
  const options = typeof persistPreferences === 'object' ? persistPreferences : {};
  const enabled = tableId !== undefined && persistPreferences !== false;
  const persistDensity = enabled && options.density !== false;
  const persistColumns = enabled && options.columns !== false;
  const key = `${PREFERENCES_KEY_PREFIX}${tableId ?? ''}`;

  const [stored] = useState<DataTablePreferences>(() =>
    enabled ? readPreferences(key, new Set(columns.map(({ id }) => id))) : {},
  );

  const saveDensity = useCallback(
    (density: DataTableDensity) => {
      if (persistDensity) writePreferences(key, { density });
    },
    [key, persistDensity],
  );
  const saveColumnVisibility = useCallback(
    (columnVisibility: ColumnVisibility) => {
      if (persistColumns) writePreferences(key, { columnVisibility });
    },
    [key, persistColumns],
  );

  return {
    storedDensity: persistDensity ? stored.density : undefined,
    storedColumnVisibility: persistColumns ? stored.columnVisibility : undefined,
    saveDensity,
    saveColumnVisibility,
  };
}
