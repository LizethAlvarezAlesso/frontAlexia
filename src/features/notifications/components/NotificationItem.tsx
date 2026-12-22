import DraftsOutlined from '@mui/icons-material/DraftsOutlined';
import MarkEmailUnreadOutlined from '@mui/icons-material/MarkEmailUnreadOutlined';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { formatRelativeTime } from '@shared/lib';
import { notificationVisual } from '../notification-visuals';
import type { AppNotification } from '../types';
import { iconTile, notificationCard } from './notificationPanel.styles';

interface NotificationItemProps {
  notification: AppNotification;
  /** Se está guardando el cambio de leída/no leída. */
  pending?: boolean;
  onToggleRead?: (notification: AppNotification) => void;
}

/** Tarjeta de una notificación. Título y mensaje son texto plano: React los escapa. */
export function NotificationItem({ notification, pending = false, onToggleRead }: NotificationItemProps) {
  const { title, message, createdAt, read } = notification;
  const { Icon, tone, label } = notificationVisual(notification);
  const toggleLabel = read ? `Marcar «${title}» como no leída` : `Marcar «${title}» como leída`;

  return (
    <Stack component="li" direction="row" sx={(theme) => ({ ...notificationCard(theme, !read), gap: 1.5 })}>
      <Box role="img" aria-label={label} sx={(theme) => iconTile(theme, tone)}>
        <Icon fontSize="small" />
      </Box>
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Typography
          variant="body2"
          component="p"
          sx={{ fontWeight: read ? 500 : 600, color: 'text.primary', overflowWrap: 'anywhere' }}
        >
          {title}
        </Typography>
        <Typography variant="body2" sx={{ mt: 0.25, color: 'text.secondary', overflowWrap: 'anywhere' }}>
          {message}
        </Typography>
        <Typography variant="caption" component="p" sx={{ mt: 0.5, color: 'text.secondary' }}>
          <time dateTime={createdAt}>{formatRelativeTime(createdAt)}</time>
          {/* El estado también se dice con texto, no solo con color. */}
          {!read && ' · Sin leer'}
        </Typography>
      </Box>
      <Stack sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 0.5 }}>
        {!read && (
          <Box
            aria-hidden
            sx={{ mt: 0.75, width: 8, height: 8, borderRadius: '50%', bgcolor: 'primary.main', flexShrink: 0 }}
          />
        )}
        {onToggleRead && (
          <Tooltip title={read ? 'Marcar como no leída' : 'Marcar como leída'}>
            <span style={{ marginTop: 'auto' }}>
              <IconButton
                size="small"
                aria-label={toggleLabel}
                disabled={pending}
                onClick={() => onToggleRead(notification)}
                sx={{ color: 'text.secondary' }}
              >
                {read ? <MarkEmailUnreadOutlined fontSize="small" /> : <DraftsOutlined fontSize="small" />}
              </IconButton>
            </span>
          </Tooltip>
        )}
      </Stack>
    </Stack>
  );
}
