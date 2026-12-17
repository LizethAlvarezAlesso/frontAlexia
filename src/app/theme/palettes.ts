import type { ThemePaletteDefinition, ThemePaletteId } from './types';

/** Orden en que se muestran. Agregar una paleta = un id aquí + su definición abajo. */
export const THEME_PALETTE_IDS = ['alexia', 'corporate-blue', 'emerald', 'slate', 'ocean'] as const;

export const DEFAULT_PALETTE_ID: ThemePaletteId = 'alexia';

const ON_LIGHT = '#FFFFFF';

/**
 * Paletas corporativas. En modo oscuro el primario se aclara y su texto pasa a oscuro para
 * conservar contraste AA (≥ 4.5:1) sobre las superficies oscuras; MUI deriva light, dark,
 * hover, selected y focus a partir de estos valores.
 */
export const THEME_PALETTES: Record<ThemePaletteId, ThemePaletteDefinition> = {
  alexia: {
    id: 'alexia',
    name: 'Alexia',
    sidebar: '#0D1226',
    light: {
      primary: '#6945F5',
      primaryContrastText: ON_LIGHT,
      secondary: '#A78BFA',
      secondaryContrastText: '#1E1B4B',
      background: '#F6F5FC',
      paper: '#FFFFFF',
    },
    dark: {
      primary: '#A78BFA',
      primaryContrastText: '#0D1226',
      secondary: '#C4B5FD',
      secondaryContrastText: '#0D1226',
      background: '#151526',
      paper: '#1E1E36',
    },
  },
  'corporate-blue': {
    id: 'corporate-blue',
    name: 'Azul corporativo',
    sidebar: '#10213C',
    light: {
      primary: '#2563EB',
      primaryContrastText: ON_LIGHT,
      secondary: '#38BDF8',
      secondaryContrastText: '#0B1220',
      background: '#F3F6FB',
      paper: '#FFFFFF',
    },
    dark: {
      primary: '#60A5FA',
      primaryContrastText: '#0B1220',
      secondary: '#38BDF8',
      secondaryContrastText: '#0B1220',
      background: '#111C2D',
      paper: '#182538',
    },
  },
  emerald: {
    id: 'emerald',
    name: 'Esmeralda',
    sidebar: '#102B27',
    light: {
      primary: '#047857',
      primaryContrastText: ON_LIGHT,
      secondary: '#34D399',
      secondaryContrastText: '#052E22',
      background: '#F2F8F5',
      paper: '#FFFFFF',
    },
    dark: {
      primary: '#34D399',
      primaryContrastText: '#052E22',
      secondary: '#6EE7B7',
      secondaryContrastText: '#052E22',
      background: '#10231F',
      paper: '#16302A',
    },
  },
  slate: {
    id: 'slate',
    name: 'Pizarra',
    sidebar: '#18212F',
    light: {
      primary: '#475569',
      primaryContrastText: ON_LIGHT,
      secondary: '#94A3B8',
      secondaryContrastText: '#0F172A',
      background: '#F5F6F8',
      paper: '#FFFFFF',
    },
    dark: {
      primary: '#CBD5E1',
      primaryContrastText: '#0F172A',
      secondary: '#94A3B8',
      secondaryContrastText: '#0F172A',
      background: '#171E29',
      paper: '#202A37',
    },
  },
  ocean: {
    id: 'ocean',
    name: 'Océano',
    sidebar: '#102A36',
    light: {
      primary: '#0E7490',
      primaryContrastText: ON_LIGHT,
      secondary: '#22D3EE',
      secondaryContrastText: '#082F49',
      background: '#F0F7FA',
      paper: '#FFFFFF',
    },
    dark: {
      primary: '#67E8F9',
      primaryContrastText: '#082F49',
      secondary: '#22D3EE',
      secondaryContrastText: '#082F49',
      background: '#10232C',
      paper: '#16303C',
    },
  },
};

export const isThemePaletteId = (value: unknown): value is ThemePaletteId =>
  typeof value === 'string' && (THEME_PALETTE_IDS as readonly string[]).includes(value);
