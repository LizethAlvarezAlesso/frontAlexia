import { useMemo } from 'react';
import { AdminLayout } from '@layouts/AdminLayout';
import {
  DEFAULT_THEME_PREFERENCES,
  isThemePaletteId,
  THEME_PALETTE_IDS,
  THEME_PALETTES,
  useThemePreferences,
} from '../theme';

const PALETTE_OPTIONS = THEME_PALETTE_IDS.map((id) => THEME_PALETTES[id]);

/**
 * Composición: la app inyecta al layout la apariencia (modo, paleta y acciones) por props.
 * Así el layout no depende de app/theme (ADR 0004).
 */
export function AdminShell() {
  const { mode, palette, setMode, setPalette, resetPreferences } = useThemePreferences();
  const appearance = useMemo(
    () => ({
      mode,
      paletteId: palette as string,
      palettes: PALETTE_OPTIONS,
      onModeChange: setMode,
      onPaletteChange: (id: string) => {
        if (isThemePaletteId(id)) setPalette(id);
      },
      onReset: resetPreferences,
      isDefault: mode === DEFAULT_THEME_PREFERENCES.mode && palette === DEFAULT_THEME_PREFERENCES.palette,
    }),
    [mode, palette, setMode, setPalette, resetPreferences],
  );
  return <AdminLayout appearance={appearance} />;
}
