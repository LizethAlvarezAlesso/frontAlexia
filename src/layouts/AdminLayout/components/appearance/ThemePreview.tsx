import Box from '@mui/material/Box';
import type { AppearanceMode, AppearancePaletteOption } from '../../types/appearance.types';

interface ThemePreviewProps {
  palette: AppearancePaletteOption;
  mode: AppearanceMode;
  /** Miniatura pequeña (selector de modo) o vista previa del panel. */
  size?: 'sm' | 'md';
}

/**
 * Esquema visual de la interfaz con una paleta y un modo: menú, encabezado, tarjetas y botón.
 * Es decorativo (aria-hidden): los colores vienen de la opción que representa, no del tema activo.
 */
export function ThemePreview({ palette, mode, size = 'md' }: ThemePreviewProps) {
  const scheme = palette[mode];
  const isDark = mode === 'dark';
  const line = isDark ? 'rgba(226, 232, 240, 0.22)' : 'rgba(15, 23, 42, 0.12)';
  const height = size === 'sm' ? 64 : 112;
  const swatchTransition = (property: string) => `${property} 200ms ease-out`;

  return (
    <Box
      aria-hidden
      sx={{
        display: 'grid',
        gridTemplateColumns: size === 'sm' ? '22% 1fr' : '18% 1fr',
        height,
        width: '100%',
        overflow: 'hidden',
        borderRadius: 1,
        border: 1,
        borderColor: line,
        bgcolor: scheme.background,
        transition: swatchTransition('background-color'),
      }}
    >
      <Box sx={{ bgcolor: palette.sidebar, p: 0.75, display: 'grid', alignContent: 'start', gap: 0.5 }}>
        <Box sx={{ height: 6, borderRadius: 1, bgcolor: palette.sidebarActive ?? palette.light.primary }} />
        <Box sx={{ height: 4, width: '70%', borderRadius: 1, bgcolor: 'rgba(196, 201, 222, 0.35)' }} />
        <Box sx={{ height: 4, width: '80%', borderRadius: 1, bgcolor: 'rgba(196, 201, 222, 0.35)' }} />
      </Box>
      <Box sx={{ display: 'grid', gridTemplateRows: `${size === 'sm' ? 12 : 18}px 1fr`, minWidth: 0 }}>
        <Box sx={{ bgcolor: scheme.paper, borderBottom: 1, borderColor: line }} />
        <Box sx={{ p: size === 'sm' ? 0.75 : 1.25, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0.75, alignContent: 'start' }}>
          {[0, 1].map((card) => (
            <Box
              key={card}
              sx={{
                height: size === 'sm' ? 18 : 34,
                borderRadius: 0.75,
                bgcolor: scheme.paper,
                border: 1,
                borderColor: line,
                p: 0.5,
              }}
            >
              <Box sx={{ height: 3, width: '60%', borderRadius: 1, bgcolor: card === 0 ? scheme.primary : scheme.secondary }} />
            </Box>
          ))}
          {size === 'md' && (
            <Box sx={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end' }}>
              <Box sx={{ height: 14, width: 48, borderRadius: 0.75, bgcolor: scheme.primary }} />
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
}
