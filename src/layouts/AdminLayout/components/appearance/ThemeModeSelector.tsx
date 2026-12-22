import type { ReactNode } from 'react';
import CheckCircle from '@mui/icons-material/CheckCircle';
import DarkModeOutlined from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlined from '@mui/icons-material/LightModeOutlined';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import type { AppearanceMode, AppearancePaletteOption } from '../../types/appearance.types';
import { ThemePreview } from './ThemePreview';
import { optionStyles } from './option.styles';

const MODES = [
  { value: 'light', label: 'Claro', icon: <LightModeOutlined fontSize="small" /> },
  { value: 'dark', label: 'Oscuro', icon: <DarkModeOutlined fontSize="small" /> },
] as const satisfies readonly { value: AppearanceMode; label: string; icon: ReactNode }[];

interface ThemeModeSelectorProps {
  value: AppearanceMode;
  palette: AppearancePaletteOption;
  onChange: (mode: AppearanceMode) => void;
  labelId: string;
}

/** Dos opciones con miniatura. El estado seleccionado se anuncia con aria-pressed y un icono. */
export function ThemeModeSelector({ value, palette, onChange, labelId }: ThemeModeSelectorProps) {
  return (
    <Box role="group" aria-labelledby={labelId} sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5 }}>
      {MODES.map((mode) => {
        const selected = mode.value === value;
        return (
          <ButtonBase key={mode.value} aria-pressed={selected} onClick={() => onChange(mode.value)} sx={optionStyles(selected)}>
            <ThemePreview palette={palette} mode={mode.value} size="sm" />
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, width: '100%', pt: 1 }}>
              {mode.icon}
              <Typography variant="body2" sx={{ fontWeight: selected ? 600 : 500, flexGrow: 1, textAlign: 'left' }}>
                {mode.label}
              </Typography>
              {selected && <CheckCircle fontSize="small" sx={{ color: 'primary.main' }} />}
            </Box>
          </ButtonBase>
        );
      })}
    </Box>
  );
}
