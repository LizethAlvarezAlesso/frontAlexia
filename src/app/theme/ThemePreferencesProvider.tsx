import { useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';
import { Outlet } from 'react-router';
import { createAppTheme } from './create-app-theme';
import { DEFAULT_PALETTE_ID } from './palettes';
import { ThemePreferencesContext } from './theme-preferences.context';
import {
  createModeStorageManager,
  createThemePreferencesStore,
  type ThemePreferencesStore,
} from './theme-preferences.storage';
import type { ThemePreferencesContextValue } from './types';

interface ThemePreferencesProviderProps {
  children: ReactNode;
  /** Para pruebas: un almacén propio en vez del que lee localStorage. */
  store?: ThemePreferencesStore;
}

/**
 * Tema de la app según las preferencias del navegador (modo y paleta). Las preferencias se leen
 * antes del primer render y MUI aplica el modo antes de pintar (`noSsr`), así no hay parpadeo.
 * Cambiar de apariencia no remonta nada: solo cambia el objeto theme memoizado.
 */
export function ThemePreferencesProvider({ children, store: givenStore }: ThemePreferencesProviderProps) {
  const [store] = useState(() => givenStore ?? createThemePreferencesStore());
  const [storageManager] = useState(() => createModeStorageManager(store));
  const preferences = useSyncExternalStore(store.subscribe, store.get);
  const theme = useMemo(() => createAppTheme({ palette: preferences.palette }), [preferences.palette]);

  const value = useMemo<ThemePreferencesContextValue>(
    () => ({
      ...preferences,
      setMode: store.setMode,
      setPalette: store.setPalette,
      resetPreferences: store.reset,
    }),
    [preferences, store],
  );

  return (
    <ThemePreferencesContext.Provider value={value}>
      <ThemeProvider theme={theme} defaultMode={preferences.mode} storageManager={storageManager} noSsr>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ThemePreferencesContext.Provider>
  );
}

const brandTheme = createAppTheme({ palette: DEFAULT_PALETTE_ID, cssVarPrefix: 'alexia-brand' });

/**
 * Rutas de identidad (login y demás pantallas de autenticación): conservan la paleta Alexia
 * aunque la interfaz administrativa use otra (AuthLayout, además, fija el esquema claro).
 * Usa su propio prefijo de variables CSS para no pisar las de la app.
 */
export function BrandThemeScope() {
  return (
    <ThemeProvider theme={brandTheme} storageManager={null}>
      <Outlet />
    </ThemeProvider>
  );
}
