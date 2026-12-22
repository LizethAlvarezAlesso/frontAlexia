import { forwardRef } from 'react';
import ArrowUpwardRounded from '@mui/icons-material/ArrowUpwardRounded';
import StopRounded from '@mui/icons-material/StopRounded';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import InputBase from '@mui/material/InputBase';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { MESSAGE_MAX_LENGTH } from '../constants';
import { brandGradient, glassComposer } from '../utils/assistant-theme.utils';

interface AssistantComposerProps {
  value: string;
  busy: boolean;
  /** Sin permiso de consulta: se ve, pero no se puede escribir. */
  readOnly: boolean;
  onChange: (value: string) => void;
  onSend: () => void;
  onStop: () => void;
}

/** Campo de escritura: Enter envía, Shift+Enter agrega una línea y se respeta la composición (IME). */
export const AssistantComposer = forwardRef<HTMLTextAreaElement, AssistantComposerProps>(function AssistantComposer(
  { value, busy, readOnly, onChange, onSend, onStop },
  ref,
) {
  const tooLong = value.length > MESSAGE_MAX_LENGTH;
  const canSend = !readOnly && !busy && value.trim() !== '' && !tooLong;

  return (
    <Box
      component="form"
      onSubmit={(event) => {
        event.preventDefault();
        if (canSend) onSend();
      }}
      sx={{ flexShrink: 0, px: { xs: 1.5, sm: 2 }, pt: 1, pb: 'max(12px, env(safe-area-inset-bottom))' }}
    >
      <Box
        sx={(theme) => ({
          ...glassComposer(theme, tooLong),
          display: 'flex',
          alignItems: 'flex-end',
          gap: 1,
          p: 1,
          pl: 1.75,
          borderRadius: '18px',
        })}
      >
        <InputBase
          inputRef={ref}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return;
            event.preventDefault();
            if (canSend) onSend();
          }}
          multiline
          maxRows={8}
          disabled={readOnly}
          placeholder={readOnly ? 'No tienes autorización para realizar consultas.' : 'Escribe tu consulta…'}
          inputProps={{
            'aria-label': 'Mensaje para Alexia AI',
            'aria-describedby': 'alexia-ai-disclaimer',
            'aria-invalid': tooLong || undefined,
          }}
          sx={{ flex: 1, py: 0.75, typography: 'body2' }}
        />
        {busy ? (
          <Tooltip title="Detener respuesta">
            <IconButton
              aria-label="Detener respuesta"
              onClick={onStop}
              color="primary"
              sx={(theme) => ({ border: 1, borderColor: theme.alpha((theme.vars ?? theme).palette.primary.main, 0.4) })}
            >
              <StopRounded fontSize="small" />
            </IconButton>
          </Tooltip>
        ) : (
          <Tooltip title="Enviar">
            <span>
              <IconButton
                type="submit"
                aria-label="Enviar mensaje"
                disabled={!canSend}
                sx={(theme) => ({
                  backgroundImage: brandGradient(theme),
                  color: 'primary.contrastText',
                  boxShadow: `0 6px 16px -6px ${theme.alpha((theme.vars ?? theme).palette.primary.main, 0.7)}, inset 0 1px 0 ${theme.alpha((theme.vars ?? theme).palette.primary.contrastText, 0.3)}`,
                  transition: theme.transitions.create(['transform', 'box-shadow', 'opacity'], { duration: 150 }),
                  '&:hover': { transform: 'translateY(-1px)' },
                  '&.Mui-disabled': { backgroundImage: 'none', bgcolor: 'action.disabledBackground', color: 'action.disabled', boxShadow: 'none' },
                })}
              >
                <ArrowUpwardRounded fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>
        )}
      </Box>
      <Typography id="alexia-ai-disclaimer" variant="caption" color={tooLong ? 'error' : 'text.secondary'} component="p" sx={{ mt: 0.75, textAlign: 'center' }}>
        {tooLong
          ? `El mensaje supera ${MESSAGE_MAX_LENGTH.toLocaleString('es-MX')} caracteres.`
          : 'La IA puede cometer errores. Verifica la información.'}
      </Typography>
    </Box>
  );
});
