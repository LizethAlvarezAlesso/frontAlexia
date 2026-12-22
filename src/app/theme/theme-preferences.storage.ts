import { z } from 'zod';
import { DEFAULT_PALETTE_ID, THEME_PALETTE_IDS } from './palettes';
import type { ThemeMode, ThemePreferences } from './types';

export const THEME_PREFERENCES_STORAGE_KEY = 'alexia:theme-preferences';

export const DEFAULT_THEME_PREFERENCES: ThemePreferences = Object.freeze({
  version: 1,
  mode: 'light',
  palette: DEFAULT_PALETTE_ID,
});

const preferencesSchema = z.object({
  version: z.literal(1),
  mode: z.enum(['light', 'dark']),
  palette: z.enum(THEME_PALETTE_IDS),
});

/** Cualquier valor desconocido, viejo o dañado se convierte en la configuración predeterminada. */
export function parseThemePreferences(raw: string | null): ThemePreferences {
  if (raw === null) return DEFAULT_THEME_PREFERENCES;
  try {
    const result = preferencesSchema.safeParse(JSON.parse(raw));
    return result.success ? result.data : DEFAULT_THEME_PREFERENCES;
  } catch {
    return DEFAULT_THEME_PREFERENCES;
  }
}

/** El almacenamiento puede no existir (modo privado, políticas del navegador): nunca rompe la app. */
function storage(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}

export function readThemePreferences(): ThemePreferences {
  try {
    return parseThemePreferences(storage()?.getItem(THEME_PREFERENCES_STORAGE_KEY) ?? null);
  } catch {
    return DEFAULT_THEME_PREFERENCES;
  }
}

export function writeThemePreferences(preferences: ThemePreferences): void {
  try {
    storage()?.setItem(THEME_PREFERENCES_STORAGE_KEY, JSON.stringify(preferences));
  } catch {
    /* sin espacio o bloqueado: la preferencia dura hasta recargar */
  }
}

export function clearThemePreferences(): void {
  try {
    storage()?.removeItem(THEME_PREFERENCES_STORAGE_KEY);
  } catch {
    /* almacenamiento no disponible */
  }
}

type Listener = () => void;

/**
 * Estado de las preferencias en memoria, leído una vez antes del primer render (sin parpadeo).
 * React lo consume con `useSyncExternalStore` y MUI con `modeStorageManager`: hay una sola
 * fuente de verdad y una sola clave en localStorage.
 */
export function createThemePreferencesStore(initial: ThemePreferences = readThemePreferences()) {
  let current = initial;
  const listeners = new Set<Listener>();

  const set = (next: ThemePreferences) => {
    if (next.mode === current.mode && next.palette === current.palette) return;
    current = next;
    writeThemePreferences(next);
    listeners.forEach((listener) => listener());
  };

  return {
    get: () => current,
    subscribe(listener: Listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    setMode: (mode: ThemeMode) => set({ ...current, mode }),
    setPalette: (palette: ThemePreferences['palette']) => set({ ...current, palette }),
    reset() {
      clearThemePreferences();
      if (current.mode === DEFAULT_THEME_PREFERENCES.mode && current.palette === DEFAULT_THEME_PREFERENCES.palette) {
        return;
      }
      current = DEFAULT_THEME_PREFERENCES;
      listeners.forEach((listener) => listener());
    },
  };
}

export type ThemePreferencesStore = ReturnType<typeof createThemePreferencesStore>;

/** Claves con las que MUI pide guardar el modo; las de esquemas de color no se usan. */
const MUI_MODE_KEY = 'mui-mode';

/**
 * `storageManager` de MUI conectado al almacén: `useColorScheme().setMode` guarda en
 * `alexia:theme-preferences` y un cambio de preferencias actualiza el modo de MUI.
 */
export function createModeStorageManager(store: ThemePreferencesStore) {
  return ({ key }: { key: string }) => {
    if (key !== MUI_MODE_KEY) {
      return { get: (defaultValue: unknown) => defaultValue, set: () => undefined, subscribe: () => () => undefined };
    }
    return {
      get: () => store.get().mode,
      set(value: unknown) {
        if (value === 'light' || value === 'dark') store.setMode(value);
      },
      subscribe(handler: (value: unknown) => void) {
        return store.subscribe(() => handler(store.get().mode));
      },
    };
  };
}
