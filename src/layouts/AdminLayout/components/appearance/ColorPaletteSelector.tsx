import CheckCircle from '@mui/icons-material/CheckCircle';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import type { AppearanceMode, AppearancePaletteOption } from '../../types/appearance.types';
import { optionStyles } from './option.styles';

interface ColorPaletteSelectorProps<P extends string> {
  value: P;
  mode: AppearanceMode;
  palettes: readonly AppearancePaletteOption<P>[];
  onChange: (paletteId: P) => void;
  labelId: string;
}

/** Las paletas corporativas como tarjetas: muestra del primario y del secundario, nombre y marca. */
export function ColorPaletteSelector<P extends string>({
  value,
  mode,
  palettes,
  onChange,
  labelId,
}: ColorPaletteSelectorProps<P>) {
  return (
    <Box role="group" aria-labelledby={labelId} sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 1.5 }}>
      {palettes.map((palette) => {
        const selected = palette.id === value;
        const scheme = palette[mode];
        return (
          <ButtonBase
            key={palette.id}
            aria-pressed={selected}
            onClick={() => onChange(palette.id)}
            sx={[optionStyles(selected), { flexDirection: 'row', alignItems: 'center', gap: 1.25, px: 1.25 }]}
          >
            <Box aria-hidden sx={{ position: 'relative', width: 32, height: 32, flexShrink: 0 }}>
              <Box sx={{ position: 'absolute', inset: 0, borderRadius: '50%', bgcolor: palette.sidebar }} />
              <Box sx={{ position: 'absolute', top: 4, left: 4, width: 16, height: 16, borderRadius: '50%', bgcolor: scheme.primary }} />
              <Box
                sx={{ position: 'absolute', bottom: 4, right: 4, width: 12, height: 12, borderRadius: '50%', bgcolor: scheme.secondary }}
              />
            </Box>
            <Typography variant="body2" sx={{ flexGrow: 1, textAlign: 'left', fontWeight: selected ? 600 : 500 }}>
              {palette.name}
            </Typography>
            {selected && <CheckCircle fontSize="small" sx={{ color: 'primary.main' }} />}
          </ButtonBase>
        );
      })}
    </Box>
  );
}
