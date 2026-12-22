import type { AlexiaTokens } from './tokens';

/**
 * Menú lateral: superficie oscura en ambos modos. Son colores ya resueltos (sin `alpha()` sobre
 * variables CSS propias, que MUI no acompaña de canales RGB y vuelven inválida la declaración).
 */
export interface SidebarTokens {
  background: string;
  /** Brillo discreto del primario en la esquina superior. */
  glow: string;
  text: string;
  textSecondary: string;
  icon: string;
  activeBackground: string;
  activeText: string;
  activeIcon: string;
  hoverBackground: string;
  divider: string;
  disabledText: string;
  focusRing: string;
}

/**
 * Superficie de marca oscura con fondo tecnológico (bienvenida del panel, login). Valores ya
 * resueltos: degradados y colores listos para usar como `background`, `stroke` o `bgcolor`.
 */
export interface BrandSurfaceTokens {
  background: string;
  dotGrid: string;
  glowPrimary: string;
  glowSecondary: string;
  waveStroke1: string;
  waveStroke2: string;
  waveStroke3: string;
  particle: string;
}

/** Extiende los tipos del Theme de MUI con los tokens propios de Alexia. */
declare module '@mui/material/styles' {
  interface Theme {
    alexia: AlexiaTokens;
  }
  interface ThemeOptions {
    alexia?: AlexiaTokens;
  }
  interface Palette {
    statusText: { success: string; error: string; warning: string };
    sidebar: SidebarTokens;
    brandSurface: BrandSurfaceTokens;
  }
  interface PaletteOptions {
    statusText?: { success: string; error: string; warning: string };
    sidebar?: SidebarTokens;
    brandSurface?: BrandSurfaceTokens;
  }
}

export {};
