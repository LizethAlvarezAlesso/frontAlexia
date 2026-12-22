export { createAppTheme, defaultTheme } from './create-app-theme';
export { DEFAULT_PALETTE_ID, THEME_PALETTE_IDS, THEME_PALETTES, isThemePaletteId } from './palettes';
export { BrandThemeScope, ThemePreferencesProvider } from './ThemePreferencesProvider';
export { useThemePreferences } from './theme-preferences.context';
export {
  DEFAULT_THEME_PREFERENCES,
  THEME_PREFERENCES_STORAGE_KEY,
  createThemePreferencesStore,
  parseThemePreferences,
  readThemePreferences,
} from './theme-preferences.storage';
export type { ThemeMode, ThemePaletteId, ThemePreferences, ThemePreferencesActions } from './types';

/** Compatibilidad: tema con la paleta predeterminada. */
export { defaultTheme as theme } from './create-app-theme';
