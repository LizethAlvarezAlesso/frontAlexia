import CheckCircleRounded from '@mui/icons-material/CheckCircleRounded';
import RadioButtonUncheckedRounded from '@mui/icons-material/RadioButtonUncheckedRounded';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { visuallyHidden } from '@shared/theme';
import { evaluatePassword, type PasswordStrengthLevel } from '../utils/password.utils';

const METER_SEGMENTS = [1, 2, 3] as const;

const LEVEL_UI: Record<PasswordStrengthLevel, { label: string; barColor: string; textColor: string }> = {
  empty: { label: 'Aún no escribes una contraseña', barColor: 'divider', textColor: 'text.secondary' },
  weak: { label: 'Débil', barColor: 'error.main', textColor: 'statusText.error' },
  fair: { label: 'Regular', barColor: 'warning.main', textColor: 'statusText.warning' },
  strong: { label: 'Fuerte', barColor: 'success.main', textColor: 'statusText.success' },
};

interface PasswordStrengthProps {
  password: string;
  id?: string;
}

/**
 * Medidor de fortaleza y requisitos pendientes. La evaluación vive en password.utils;
 * aquí solo se presenta. La fortaleza se comunica con barra, texto e iconos (no solo color).
 */
export function PasswordStrength({ password, id }: PasswordStrengthProps) {
  const { level, score, requirements } = evaluatePassword(password);
  const ui = LEVEL_UI[level];

  return (
    <Box id={id} sx={{ mt: 1.5 }}>
      <Box aria-hidden="true" sx={{ display: 'flex', gap: 0.75 }}>
        {METER_SEGMENTS.map((segment) => (
          <Box
            key={segment}
            sx={{ position: 'relative', flex: 1, height: 4, borderRadius: 2, overflow: 'hidden', bgcolor: 'divider' }}
          >
            <Box
              sx={(theme) => ({
                position: 'absolute',
                inset: 0,
                bgcolor: ui.barColor,
                transformOrigin: 'left center',
                transform: segment <= score ? 'scaleX(1)' : 'scaleX(0)',
                transition: theme.transitions.create(['transform', 'background-color'], {
                  duration: theme.alexia.motion.duration.field,
                  easing: theme.alexia.motion.easing.out,
                }),
              })}
            />
          </Box>
        ))}
      </Box>

      <Typography role="status" variant="caption" sx={{ display: 'block', mt: 0.75, color: ui.textColor }}>
        {level === 'empty' ? (
          ui.label
        ) : (
          <>
            Seguridad de la contraseña: <strong>{ui.label}</strong>
          </>
        )}
      </Typography>

      <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, mt: 1, display: 'grid', gap: 0.5 }}>
        {requirements.map((requirement) => (
          <Box
            component="li"
            key={requirement.id}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              fontSize: '0.8125rem',
              color: requirement.met ? 'statusText.success' : 'text.secondary',
            }}
          >
            {requirement.met ? (
              <CheckCircleRounded aria-hidden="true" sx={{ fontSize: 16 }} />
            ) : (
              <RadioButtonUncheckedRounded aria-hidden="true" sx={{ fontSize: 16 }} />
            )}
            <span>{requirement.label}</span>
            <Box component="span" sx={visuallyHidden}>
              {requirement.met ? '(cumplido)' : '(pendiente)'}
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
