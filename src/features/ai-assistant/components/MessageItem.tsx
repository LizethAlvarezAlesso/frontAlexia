import { useState } from 'react';
import CheckRounded from '@mui/icons-material/CheckRounded';
import ContentCopyRounded from '@mui/icons-material/ContentCopyRounded';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { visuallyHidden } from '@shared/theme';
import type { AssistantMessage } from '../types';
import { glassBubble } from '../utils/assistant-theme.utils';
import { AssistantOrb } from './AssistantOrb';
import { MessageContent } from './MessageContent';

const AVATAR_SIZE = 28;

export function MessageItem({ message }: { message: AssistantMessage }) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';
  const streaming = message.state === 'streaming';
  const empty = message.content === '';

  const copy = () => {
    void navigator.clipboard
      ?.writeText(message.content)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      })
      .catch(() => undefined);
  };

  // Mientras no llega texto, el progreso se muestra en la línea de estado, no en una burbuja vacía.
  if (!isUser && empty) return <Box component="li" aria-busy={streaming || undefined} sx={{ display: 'none' }} />;

  return (
    <Box
      component="li"
      aria-busy={streaming || undefined}
      sx={{ display: 'flex', gap: 1.25, justifyContent: isUser ? 'flex-end' : 'flex-start', alignItems: 'flex-start' }}
    >
      <Typography component="h3" sx={visuallyHidden}>
        {isUser ? 'Tú' : 'Alexia AI'}
      </Typography>
      {!isUser && (
        <Box sx={{ pt: 0.5 }}>
          <AssistantOrb status={streaming ? 'streaming' : 'completed'} size={AVATAR_SIZE} active={streaming} compact />
        </Box>
      )}
      <Box sx={{ minWidth: 0, maxWidth: isUser ? '85%' : `calc(100% - ${String(AVATAR_SIZE + 10)}px)`, display: 'flex', flexDirection: 'column', alignItems: isUser ? 'flex-end' : 'flex-start', gap: 0.5 }}>
        <Box
          sx={(theme) => ({
            ...glassBubble(theme, isUser ? 'primary' : 'neutral'),
            maxWidth: '100%',
            px: 1.75,
            py: 1.25,
            borderRadius: '18px',
            ...(isUser ? { borderBottomRightRadius: '6px' } : { borderTopLeftRadius: '6px' }),
            color: 'text.primary',
          })}
        >
          <MessageContent text={message.content} />
        </Box>
        {!isUser && !streaming && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'text.secondary', pl: 0.5 }}>
            <Tooltip title={copied ? 'Copiado' : 'Copiar respuesta'}>
              <IconButton size="small" aria-label={copied ? 'Respuesta copiada' : 'Copiar respuesta'} onClick={copy} sx={{ color: 'inherit' }}>
                {copied ? <CheckRounded fontSize="inherit" /> : <ContentCopyRounded fontSize="inherit" />}
              </IconButton>
            </Tooltip>
            {message.state === 'partial' && <Typography variant="caption">Respuesta incompleta</Typography>}
            {message.simulated && <Typography variant="caption">Respuesta simulada</Typography>}
          </Box>
        )}
      </Box>
    </Box>
  );
}
