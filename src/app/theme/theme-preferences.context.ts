import { createContext, useContext } from 'react';
import type { ThemePreferencesContextValue } from './types';

export const ThemePreferencesContext = createContext<ThemePreferencesContextValue | null>(null);

/** Preferencias y acciones. Solo para la composición de `app`; el layout las recibe por props. */
export function useThemePreferences(): ThemePreferencesContextValue {
  const value = useContext(ThemePreferencesContext);
  if (!value) throw new Error('useThemePreferences debe usarse dentro de ThemePreferencesProvider');
  return value;
}
