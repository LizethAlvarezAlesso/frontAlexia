export type AppearanceMode = 'light' | 'dark';

/** Colores de muestra de una paleta en un modo (solo para miniaturas y muestras). */
export interface AppearanceSchemeSwatch {
  primary: string;
  secondary: string;
  background: string;
  paper: string;
}

export interface AppearancePaletteOption<P extends string = string> {
  id: P;
  name: string;
  sidebar: string;
  /** Elemento activo del menú, si no es el primario del modo claro. */
  sidebarActive?: string;
  light: AppearanceSchemeSwatch;
  dark: AppearanceSchemeSwatch;
}

/**
 * Apariencia que la composición de la app inyecta al layout. El layout no sabe cómo se construye
 * el tema ni dónde se guarda: solo muestra las opciones y avisa los cambios.
 */
export interface AppearanceSettings<P extends string = string> {
  mode: AppearanceMode;
  paletteId: P;
  palettes: readonly AppearancePaletteOption<P>[];
  onModeChange: (mode: AppearanceMode) => void;
  onPaletteChange: (paletteId: P) => void;
  onReset: () => void;
  /** La apariencia ya es la predeterminada (el botón Restablecer no hace nada). */
  isDefault: boolean;
}
