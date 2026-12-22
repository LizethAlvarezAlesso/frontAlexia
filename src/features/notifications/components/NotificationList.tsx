import type { ReactNode } from 'react';
import CheckCircleOutlined from '@mui/icons-material/CheckCircleOutlined';
import DraftsOutlined from '@mui/icons-material/DraftsOutlined';
import ErrorOutlineOutlined from '@mui/icons-material/ErrorOutlineOutlined';
import InfoOutlined from '@mui/icons-material/InfoOutlined';
import MarkEmailUnreadOutlined from '@mui/icons-material/MarkEmailUnreadOutlined';
import NotificationsNoneOutlined from '@mui/icons-material/NotificationsNoneOutlined';
import WarningAmberOutlined from '@mui/icons-material/WarningAmberOutlined';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { formatRelativeTime } from '@shared/lib';
import { EmptyState } from '@shared/ui';
import type { AppNotification, NotificationKind } from '../types';

const KINDS: Record<NotificationKind, { label: string; color: string; icon: ReactNode }> = {
  info: { label: 'Información', color: 'primary.main', icon: <InfoOutlined fontSize="small" /> },
  success: { label: 'Completado', color: 'statusText.success', icon: <CheckCircleOutlined fontSize="small" /> },
  warning: { label: 'Aviso', color: 'statusText.warning', icon: <WarningAmberOutlined fontSize="small" /> },
  error: { label: 'Alerta', color: 'statusText.error', icon: <ErrorOutlineOutlined fontSize="small" /> },
};

interface NotificationListProps {
  notifications: AppNotification[];
  loading?: boolean;
  /** Id de la notificación que se está actualizando, si hay alguna. */
  pendingId?: number | null;
  onToggleRead?: (notification: AppNotification) => void;
}

export function NotificationList({ notifications, loading = false, pendingId = null, onToggleRead }: NotificationListProps) {
  if (loading) {
    return (
      <Stack aria-busy sx={{ gap: 2, p: 2 }}>
        {[1, 2, 3].map((row) => (
          <div key={row}>
            <Skeleton width="55%" />
            <Skeleton width="90%" />
          </div>
        ))}
      </Stack>
    );
  }

  if (notifications.length === 0) {
    return (
      <EmptyState
        icon={<NotificationsNoneOutlined fontSize="large" />}
        title="Estás al día"
        description="Aquí aparecerán tus notificaciones."
      />
    );
  }

  return (
    <Stack component="ul" sx={{ m: 0, p: 0, listStyle: 'none' }}>
      {notifications.map((notification) => {
        const { id, kind, title, message, createdAt, read } = notification;
        const toggleLabel = read ? `Marcar «${title}» como no leída` : `Marcar «${title}» como leída`;
        return (
          <Stack
            key={id}
            component="li"
            direction="row"
            sx={{
              gap: 1.5,
              px: 2,
              py: 1.5,
              borderTop: 1,
              borderColor: 'divider',
              bgcolor: read ? undefined : 'action.hover',
            }}
          >
            <Box role="img" aria-label={KINDS[kind].label} sx={{ pt: 0.25, color: KINDS[kind].color }}>
              {KINDS[kind].icon}
            </Box>
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography variant="body2" sx={{ fontWeight: read ? 500 : 700, overflowWrap: 'anywhere' }}>
                {title}
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', overflowWrap: 'anywhere' }}>
                {message}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                <time dateTime={createdAt}>{formatRelativeTime(createdAt)}</time>
                {!read && ' · Sin leer'}
              </Typography>
            </Box>
            {onToggleRead && (
              <Tooltip title={read ? 'Marcar como no leída' : 'Marcar como leída'}>
                <span>
                  <IconButton
                    size="small"
                    aria-label={toggleLabel}
                    disabled={pendingId === id}
                    onClick={() => onToggleRead(notification)}
                  >
                    {read ? <MarkEmailUnreadOutlined fontSize="small" /> : <DraftsOutlined fontSize="small" />}
                  </IconButton>
                </span>
              </Tooltip>
            )}
          </Stack>
        );
      })}
    </Stack>
  );
}
