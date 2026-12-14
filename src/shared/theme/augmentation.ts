import type { AlexiaTokens } from './tokens';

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
  }
  interface PaletteOptions {
    statusText?: { success: string; error: string; warning: string };
  }
}

export {};
