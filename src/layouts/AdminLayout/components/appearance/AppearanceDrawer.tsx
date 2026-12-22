import { useId } from 'react';
import Close from '@mui/icons-material/Close';
import RestartAltOutlined from '@mui/icons-material/RestartAltOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { AppearanceSettings } from '../../types/appearance.types';
import { ColorPaletteSelector } from './ColorPaletteSelector';
import { ThemeModeSelector } from './ThemeModeSelector';
import { ThemePreview } from './ThemePreview';

interface AppearanceDrawerProps {
  open: boolean;
  onClose: () => void;
  appearance: AppearanceSettings;
}

/**
 * Panel de apariencia. Cada cambio se aplica y se guarda al momento: no hay botón Guardar y
 * cerrar no revierte nada. El Drawer de MUI atrapa el foco, cierra con Escape y lo devuelve.
 */
export function AppearanceDrawer({ open, onClose, appearance }: AppearanceDrawerProps) {
  const titleId = useId();
  const modeLabelId = useId();
  const paletteLabelId = useId();
  const current = appearance.palettes.find((palette) => palette.id === appearance.paletteId) ?? appearance.palettes[0];
  if (!current) return null;

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      slotProps={{
        paper: {
          role: 'dialog',
          'aria-labelledby': titleId,
          sx: { width: { xs: '100%', sm: 380 }, maxWidth: '100%', borderRadius: 0 },
        },
      }}
    >
      <Stack sx={{ height: '100%' }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, px: 3, pt: 2.5, pb: 2 }}>
          <Box sx={{ flexGrow: 1 }}>
            <Typography id={titleId} variant="h6" component="h2">
              Personalizar apariencia
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Adapta Alexia a tu estilo.
            </Typography>
          </Box>
          <IconButton aria-label="Cerrar" onClick={onClose} edge="end">
            <Close />
          </IconButton>
        </Box>
        <Divider />

        <Stack sx={{ gap: 3, px: 3, py: 2.5, overflowY: 'auto', flexGrow: 1 }}>
          <ThemePreview palette={current} mode={appearance.mode} />

          <Box component="section">
            <Typography id={modeLabelId} variant="subtitle2" component="h3" sx={{ mb: 1.25 }}>
              Modo
            </Typography>
            <ThemeModeSelector
              value={appearance.mode}
              palette={current}
              onChange={appearance.onModeChange}
              labelId={modeLabelId}
            />
          </Box>

          <Box component="section">
            <Typography id={paletteLabelId} variant="subtitle2" component="h3" sx={{ mb: 1.25 }}>
              Paleta de color
            </Typography>
            <ColorPaletteSelector
              value={appearance.paletteId}
              mode={appearance.mode}
              palettes={appearance.palettes}
              onChange={appearance.onPaletteChange}
              labelId={paletteLabelId}
            />
          </Box>

          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            Tus preferencias se guardan en este navegador y se aplican al instante.
          </Typography>
        </Stack>

        <Divider />
        <Box sx={{ px: 3, py: 2 }}>
          <Button
            variant="outlined"
            color="inherit"
            fullWidth
            startIcon={<RestartAltOutlined />}
            onClick={appearance.onReset}
            disabled={appearance.isDefault}
          >
            Restablecer valores predeterminados
          </Button>
        </Box>
      </Stack>
    </Drawer>
  );
}
