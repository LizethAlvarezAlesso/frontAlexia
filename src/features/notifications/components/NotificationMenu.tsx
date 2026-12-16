import { useId, useState } from 'react';
import NotificationsNoneOutlined from '@mui/icons-material/NotificationsNoneOutlined';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Popover from '@mui/material/Popover';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { DemoDataChip, ErrorState } from '@shared/ui';
import { useMarkAllAsRead } from '../hooks/useMarkAllAsRead';
import { useNotifications } from '../hooks/useNotifications';
import { NotificationList } from './NotificationList';

export function NotificationMenu() {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const titleId = useId();
  const { data = [], isPending, error, refetch } = useNotifications();
  const markAllAsRead = useMarkAllAsRead();
  const unreadCount = data.filter((notification) => !notification.read).length;

  return (
    <>
      <Tooltip title="Notificaciones">
        <IconButton
          aria-label={unreadCount > 0 ? `Notificaciones (${unreadCount} sin leer)` : 'Notificaciones'}
          aria-haspopup="dialog"
          aria-expanded={anchor !== null}
          onClick={(event) => setAnchor(event.currentTarget)}
          sx={(theme) => ({ width: theme.alexia.layout.touchTarget, height: theme.alexia.layout.touchTarget })}
        >
          <Badge badgeContent={unreadCount} color="primary">
            <NotificationsNoneOutlined />
          </Badge>
        </IconButton>
      </Tooltip>
      <Popover
        open={anchor !== null}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          paper: {
            role: 'dialog',
            'aria-labelledby': titleId,
            sx: (theme) => ({
              width: 380,
              maxWidth: 'calc(100vw - 32px)',
              maxHeight: 'min(560px, calc(100dvh - 96px))',
              borderRadius: `${theme.alexia.radius.md}px`,
              boxShadow: theme.alexia.elevation.lg,
            }),
          },
        }}
      >
        <Stack
          direction="row"
          sx={{ flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 1, px: 2, py: 1.5 }}
        >
          <Typography id={titleId} variant="h6" component="h2">
            Notificaciones
          </Typography>
          {unreadCount > 0 && (
            <Button size="small" variant="text" loading={markAllAsRead.isPending} onClick={() => markAllAsRead.mutate()}>
              Marcar como leídas
            </Button>
          )}
        </Stack>
        {error ? (
          <ErrorState error={error} onRetry={() => void refetch()} />
        ) : (
          <NotificationList notifications={data} loading={isPending} />
        )}
        {data.length > 0 && (
          <Box sx={{ px: 2, py: 1.5, borderTop: 1, borderColor: 'divider', '&:empty': { display: 'none' } }}>
            <DemoDataChip />
          </Box>
        )}
      </Popover>
    </>
  );
}
