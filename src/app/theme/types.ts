import type { THEME_PALETTE_IDS } from './palettes';

export type ThemeMode = 'light' | 'dark';

/** Identificadores válidos: salen de la lista de paletas, la única fuente de verdad. */
export type ThemePaletteId = (typeof THEME_PALETTE_IDS)[number];

/** Lo único que se guarda en localStorage. Nunca el Theme de MUI ni datos de la sesión. */
export interface ThemePreferences {
  version: 1;
  mode: ThemeMode;
  palette: ThemePaletteId;
}

export interface ThemePreferencesActions {
  setMode: (mode: ThemeMode) => void;
  setPalette: (palette: ThemePaletteId) => void;
  resetPreferences: () => void;
}

export type ThemePreferencesContextValue = ThemePreferences & ThemePreferencesActions;

/** Colores de una paleta en un modo. Lo demás (tipografía, sombras, overrides) es común. */
export interface SchemeColors {
  primary: string;
  primaryContrastText: string;
  secondary: string;
  secondaryContrastText: string;
  background: string;
  paper: string;
}

export interface ThemePaletteDefinition {
  id: ThemePaletteId;
  name: string;
  /** Menú lateral: siempre oscuro, en ambos modos. */
  sidebar: string;
  /** Fondo del elemento activo del menú, cuando el primario claro no se distingue del menú. */
  sidebarActive?: string;
  light: SchemeColors;
  dark: SchemeColors;
}
