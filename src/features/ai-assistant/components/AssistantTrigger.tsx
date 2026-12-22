import AutoAwesomeOutlined from '@mui/icons-material/AutoAwesomeOutlined';
import Badge from '@mui/material/Badge';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import { keyframes } from '@mui/material/styles';
import { REDUCED_MOTION_QUERY } from '@shared/theme';
import { useAssistantAccess } from '../hooks/useAssistantAccess';
import { assistantUi, isBusy, useAssistantStore } from '../store/assistant.store';

const spin = keyframes`
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
`;

export const ASSISTANT_PANEL_ID = 'alexia-ai-panel';

/** Botón del Navbar. Sin permiso de acceso no se muestra. */
export function AssistantTrigger() {
  const { canAccess } = useAssistantAccess();
  const open = useAssistantStore((state) => state.open);
  const busy = useAssistantStore((state) => isBusy(state.status));
  const unread = useAssistantStore((state) => state.unread);
  if (!canAccess) return null;

  const label = busy ? 'Alexia AI: procesando tu consulta' : unread ? 'Alexia AI: hay una respuesta nueva' : 'Alexia AI';

  return (
    <Tooltip title="Alexia AI">
      <IconButton
        aria-label={label}
        aria-expanded={open}
        aria-controls={open ? ASSISTANT_PANEL_ID : undefined}
        onClick={assistantUi.toggle}
        sx={(theme) => ({
          width: theme.alexia.layout.touchTarget,
          height: theme.alexia.layout.touchTarget,
          color: open ? 'primary.main' : 'text.secondary',
          bgcolor: open ? theme.alpha((theme.vars ?? theme).palette.primary.main, 0.12) : 'transparent',
          '& .assistant-icon': { animation: busy ? `${spin} 2.4s linear infinite` : 'none' },
          [REDUCED_MOTION_QUERY]: { '& .assistant-icon': { animation: 'none' } },
        })}
      >
        <Badge color="primary" variant="dot" invisible={!unread && !busy} overlap="circular">
          <AutoAwesomeOutlined className="assistant-icon" />
        </Badge>
      </IconButton>
    </Tooltip>
  );
}
