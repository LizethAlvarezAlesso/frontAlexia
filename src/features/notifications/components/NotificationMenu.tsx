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
import { PANEL_PAGE_SIZE } from '../constants';
import { useBrowserPush } from '../hooks/useBrowserPush';
import { useMarkAllAsRead } from '../hooks/useMarkAllAsRead';
import { useNotifications } from '../hooks/useNotifications';
import { useSetNotificationRead } from '../hooks/useSetNotificationRead';
import { useUnreadCount } from '../hooks/useUnreadCount';
import { BrowserPushControl } from './BrowserPushControl';
import { NotificationList } from './NotificationList';

const PANEL_QUERY = { page: 0, pageSize: PANEL_PAGE_SIZE, status: 'all' } as const;

interface NotificationMenuProps {
  /**
   * Si la persona tiene la bandeja (`notifications:access`). Lo decide el layout con los permisos de
   * la sesión; ocultar la campana es experiencia: el backend autoriza cada solicitud.
   */
  enabled: boolean;
}

export function NotificationMenu({ enabled }: NotificationMenuProps) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const titleId = useId();
  const open = anchor !== null;
  const { data: unreadCount = 0 } = useUnreadCount(enabled);
  const { data, isPending, error, refetch } = useNotifications(PANEL_QUERY, enabled && open);
  const markAllAsRead = useMarkAllAsRead();
  const setRead = useSetNotificationRead();
  const push = useBrowserPush(enabled);

  if (!enabled) return null;

  const notifications = data?.items ?? [];
  const total = data?.total ?? 0;

  return (
    <>
      <Tooltip title="Notificaciones">
        <IconButton
          aria-label={unreadCount > 0 ? `Notificaciones (${unreadCount} sin leer)` : 'Notificaciones'}
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={(event) => setAnchor(event.currentTarget)}
          sx={(theme) => ({ width: theme.alexia.layout.touchTarget, height: theme.alexia.layout.touchTarget })}
        >
          <Badge badgeContent={unreadCount} max={99} color="primary">
            <NotificationsNoneOutlined />
          </Badge>
        </IconButton>
      </Tooltip>
      <Popover
        open={open}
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
              Marcar todas como leídas
            </Button>
          )}
        </Stack>
        <BrowserPushControl
          status={push.status}
          pending={push.pending}
          failed={push.failed}
          onTurnOn={push.turnOn}
          onTurnOff={push.turnOff}
        />
        {error ? (
          <ErrorState error={error} onRetry={() => void refetch()} />
        ) : (
          <NotificationList
            notifications={notifications}
            loading={isPending}
            pendingId={setRead.isPending ? setRead.variables.id : null}
            onToggleRead={({ id, read }) => setRead.mutate({ id, read: !read })}
          />
        )}
        {(total > notifications.length || notifications.length > 0) && (
          <Stack
            direction="row"
            sx={{
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: 1,
              px: 2,
              py: 1.5,
              borderTop: 1,
              borderColor: 'divider',
              '&:empty': { display: 'none' },
            }}
          >
            {total > notifications.length && (
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                {`Se muestran las ${notifications.length} más recientes de ${total}.`}
              </Typography>
            )}
            <Box sx={{ '&:empty': { display: 'none' } }}>
              <DemoDataChip />
            </Box>
          </Stack>
        )}
      </Popover>
    </>
  );
}
