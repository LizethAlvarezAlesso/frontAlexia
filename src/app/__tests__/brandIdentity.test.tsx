import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AlexiaLogo, alexiaLogoFootprintHeight } from '@shared/ui';
import {
  createAppTheme,
  DEFAULT_PALETTE_ID,
  DEFAULT_THEME_PREFERENCES,
  parseThemePreferences,
  THEME_PALETTE_IDS,
  THEME_PALETTES,
} from '../theme';

/** Contraste WCAG entre dos colores `#RRGGBB`. */
function contrast(a: string, b: string): number {
  const luminance = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe('identidad corporativa', () => {
  it('Alexia es la paleta predeterminada y usa los colores oficiales', () => {
    expect(DEFAULT_PALETTE_ID).toBe('alexia');
    expect(DEFAULT_THEME_PREFERENCES.palette).toBe('alexia');
    expect(THEME_PALETTES.alexia.light.primary).toBe('#0E3B57');
    expect(THEME_PALETTES.alexia.light.secondary).toBe('#B4B4B4');
  });

  it('quien ya tenía la paleta Alexia recibe los colores nuevos; las demás preferencias se respetan', () => {
    const previous = parseThemePreferences(JSON.stringify({ version: 1, mode: 'dark', palette: 'alexia' }));
    expect(previous).toEqual({ version: 1, mode: 'dark', palette: 'alexia' });
    expect(createAppTheme({ palette: previous.palette }).palette.primary.main).toBe('#0E3B57');
    expect(parseThemePreferences(JSON.stringify({ version: 1, mode: 'light', palette: 'emerald' })).palette).toBe('emerald');
  });

  it('cada paleta cumple AA en sus textos sobre el primario y el elemento activo del menú', () => {
    for (const id of THEME_PALETTE_IDS) {
      const palette = THEME_PALETTES[id];
      for (const scheme of [palette.light, palette.dark]) {
        expect(contrast(scheme.primary, scheme.primaryContrastText), `${id} primario`).toBeGreaterThanOrEqual(4.5);
        expect(contrast(scheme.primary, scheme.background), `${id} primario sobre fondo`).toBeGreaterThanOrEqual(3);
      }
      expect(contrast(palette.sidebarActive ?? palette.light.primary, '#FFFFFF'), `${id} activo`).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe('AlexiaLogo', () => {
  it('usa la versión positiva, la negativa o el isotipo y nunca baja de 120 px', () => {
    const { rerender } = render(<AlexiaLogo size={80} />);
    const positive = screen.getByRole('img', { name: 'Alexia' });
    const positiveSrc = positive.getAttribute('src');
    expect(positive.getAttribute('width')).toBe('120');
    // Colores de marca intactos: la versión positiva lleva el azul principal.
    expect(decodeURIComponent(positiveSrc ?? '')).toMatch(/logo-positive|#0E3B57/);

    rerender(<AlexiaLogo tone="onDark" />);
    const negativeSrc = screen.getByRole('img', { name: 'Alexia' }).getAttribute('src');
    expect(negativeSrc).not.toBe(positiveSrc);

    rerender(<AlexiaLogo showWordmark={false} size={32} />);
    const isotype = screen.getByRole('img', { name: 'Alexia' });
    expect(isotype.getAttribute('src')).not.toBe(positiveSrc);
    expect(isotype.getAttribute('src')).not.toBe(negativeSrc);
    expect(isotype.getAttribute('width')).toBe('32');
  });

  it('reserva el área de protección (altura de la "l") alrededor del logotipo completo', () => {
    expect(alexiaLogoFootprintHeight(120)).toBe(40 + 2 * 28);
    expect(alexiaLogoFootprintHeight(60)).toBe(alexiaLogoFootprintHeight(120));
  });
});
