import HelpOutlineRounded from '@mui/icons-material/HelpOutlineRounded';
import InsightsOutlined from '@mui/icons-material/InsightsOutlined';
import SummarizeOutlined from '@mui/icons-material/SummarizeOutlined';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import type { AssistantStatus, AssistantSuggestion } from '../types';
import { glassChip } from '../utils/assistant-theme.utils';
import { AssistantOrb } from './AssistantOrb';

const ICONS = { analyze: InsightsOutlined, summary: SummarizeOutlined, question: HelpOutlineRounded };

interface AssistantWelcomeProps {
  name: string | null;
  status: AssistantStatus;
  active: boolean;
  suggestions: readonly AssistantSuggestion[];
  disabled: boolean;
  onSuggestion: (suggestion: AssistantSuggestion) => void;
}

/** Estado inicial: esfera, saludo y sugerencias (completan el campo; no envían solas). */
export function AssistantWelcome({ name, status, active, suggestions, disabled, onSuggestion }: AssistantWelcomeProps) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 2, px: 3, py: 4, m: 'auto' }}>
      <AssistantOrb status={status} size={120} active={active} />
      <Box>
        <Typography component="p" variant="h6" sx={{ fontWeight: 700, letterSpacing: '-0.01em' }}>
          {name ? `Hola, ${name}` : 'Hola'}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          ¿En qué puedo ayudarte hoy?
        </Typography>
      </Box>
      {suggestions.length > 0 && (
        <Box component="ul" aria-label="Sugerencias" sx={{ listStyle: 'none', p: 0, m: 0, width: '100%', maxWidth: 360, display: 'grid', gap: 1 }}>
          {suggestions.map((suggestion) => {
            const Icon = ICONS[suggestion.icon];
            return (
              <li key={suggestion.id}>
                <ButtonBase
                  disabled={disabled}
                  onClick={() => onSuggestion(suggestion)}
                  sx={(theme) => ({
                    ...glassChip(theme),
                    width: '100%',
                    justifyContent: 'flex-start',
                    gap: 1.5,
                    px: 2,
                    py: 1.25,
                    minHeight: theme.alexia.layout.touchTarget,
                    borderRadius: '14px',
                    typography: 'body2',
                    textAlign: 'left',
                    color: 'text.primary',
                    transition: theme.transitions.create(['border-color', 'background-color', 'box-shadow'], { duration: 150 }),
                    '&.Mui-focusVisible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: 2 },
                    '&.Mui-disabled': { opacity: 0.5 },
                  })}
                >
                  <Icon fontSize="small" color="primary" aria-hidden />
                  {suggestion.label}
                </ButtonBase>
              </li>
            );
          })}
        </Box>
      )}
    </Box>
  );
}
