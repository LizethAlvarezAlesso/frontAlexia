import AddCommentOutlined from '@mui/icons-material/AddCommentOutlined';
import CloseRounded from '@mui/icons-material/CloseRounded';
import CloseFullscreenRounded from '@mui/icons-material/CloseFullscreenRounded';
import OpenInFullRounded from '@mui/icons-material/OpenInFullRounded';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import type { AssistantDisplayMode, AssistantStatus } from '../types';
import { glassHeader } from '../utils/assistant-theme.utils';
import { AssistantOrb } from './AssistantOrb';

interface AssistantHeaderProps {
  titleId: string;
  mode: AssistantDisplayMode;
  status: AssistantStatus;
  canExpand: boolean;
  canStartNew: boolean;
  simulated: boolean;
  onNewConversation: () => void;
  onToggleMode: () => void;
  onClose: () => void;
}

const actionSx = { color: 'text.secondary', '&:hover': { color: 'text.primary' } } as const;

export function AssistantHeader({
  titleId,
  mode,
  status,
  canExpand,
  canStartNew,
  simulated,
  onNewConversation,
  onToggleMode,
  onClose,
}: AssistantHeaderProps) {
  const expandLabel = mode === 'expanded' ? 'Reducir panel' : 'Ampliar panel';
  return (
    <Box
      sx={(theme) => ({
        ...glassHeader(theme),
        display: 'flex',
        alignItems: 'center',
        gap: 0.5,
        minHeight: theme.alexia.layout.headerHeight,
        pl: 1.75,
        pr: 1,
        flexShrink: 0,
      })}
    >
      <AssistantOrb status={status} size={34} compact />
      <Box sx={{ minWidth: 0, flex: 1, ml: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography id={titleId} component="h2" variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.25 }} noWrap>
            Alexia AI
          </Typography>
          {simulated && (
            <Tooltip title="Respuestas simuladas para revisar la interfaz. No provienen de Alexia AI." describeChild>
              <Chip size="small" variant="outlined" label="Simulado" tabIndex={0} sx={{ height: 22 }} />
            </Tooltip>
          )}
        </Box>
        <Typography variant="caption" color="text.secondary" component="p" noWrap>
          Asistente inteligente
        </Typography>
      </Box>
      <Tooltip title="Nueva conversación">
        <span>
          <IconButton aria-label="Nueva conversación" onClick={onNewConversation} disabled={!canStartNew} sx={actionSx}>
            <AddCommentOutlined fontSize="small" />
          </IconButton>
        </span>
      </Tooltip>
      {canExpand && (
        <Tooltip title={expandLabel}>
          <IconButton aria-label={expandLabel} onClick={onToggleMode} sx={actionSx}>
            {mode === 'expanded' ? <CloseFullscreenRounded fontSize="small" /> : <OpenInFullRounded fontSize="small" />}
          </IconButton>
        </Tooltip>
      )}
      <Tooltip title="Cerrar">
        <IconButton aria-label="Cerrar Alexia AI" onClick={onClose} sx={actionSx}>
          <CloseRounded fontSize="small" />
        </IconButton>
      </Tooltip>
    </Box>
  );
}
