import { useEffect, useId, useRef, useState } from 'react';
import NotificationsNoneOutlined from '@mui/icons-material/NotificationsNoneOutlined';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Popover from '@mui/material/Popover';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { DemoDataChip, ErrorState } from '@shared/ui';
import { PANEL_PAGE_SIZE } from '../constants';
import { useBrowserPush } from '../hooks/useBrowserPush';
import { useMarkAllAsRead } from '../hooks/useMarkAllAsRead';
import { useNotifications } from '../hooks/useNotifications';
import { useSetNotificationRead } from '../hooks/useSetNotificationRead';
import { useUnreadCount } from '../hooks/useUnreadCount';
import type { NotificationStatusFilter } from '../types';
import { BrowserPushControl } from './BrowserPushControl';
import { NotificationList } from './NotificationList';
import { NotificationPanelHeader } from './NotificationPanelHeader';
import { glassPanel } from './notificationPanel.styles';

interface NotificationMenuProps {
  /**
   * Si la persona tiene la bandeja (`notifications:access`). Lo decide el layout con los permisos de
   * la sesión; ocultar la campana es experiencia: el backend autoriza cada solicitud.
   */
  enabled: boolean;
}

/**
 * Campana del encabezado y su panel. Solo orquesta: los datos vienen de los hooks (TanStack Query)
 * y cada parte visual es un componente propio.
 */
export function NotificationMenu({ enabled }: NotificationMenuProps) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [filter, setFilter] = useState<NotificationStatusFilter>('all');
  const titleId = useId();
  const panelId = useId();
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const open = anchor !== null;
  const paperRef = useRef<HTMLDivElement>(null);
  const [arrowOffset, setArrowOffset] = useState<number | null>(null);
  // El filtro lo aplica el backend (status=UNREAD): el total y la página son del conjunto filtrado.
  const query = { page: 0, pageSize: PANEL_PAGE_SIZE, status: filter } as const;
  const { data: unreadCount = 0 } = useUnreadCount(enabled);
  const { data, isPending, error, refetch } = useNotifications(query, enabled && open);
  const markAllAsRead = useMarkAllAsRead();
  const setRead = useSetNotificationRead();
  const push = useBrowserPush(enabled);

  // La flecha apunta al centro de la campana aunque MUI desplace el panel para que quepa en pantalla.
  // `offsetLeft`/`offsetWidth` no cambian con la animación de entrada (escala).
  useEffect(() => {
    if (!anchor) return;
    const frame = requestAnimationFrame(() => {
      const paper = paperRef.current;
      if (!paper) return;
      const bell = anchor.getBoundingClientRect();
      const offset = paper.offsetLeft + paper.offsetWidth - (bell.left + bell.width / 2);
      // Siempre dentro del borde redondeado del panel.
      setArrowOffset(Math.min(Math.max(offset, 24), paper.offsetWidth - 24));
    });
    return () => cancelAnimationFrame(frame);
  }, [anchor]);

  if (!enabled) return null;

  const notifications = data?.items ?? [];
  const total = data?.total ?? 0;

  return (
    <>
      <Tooltip title="Notificaciones">
        <IconButton
          aria-label={unreadCount > 0 ? `Notificaciones (${String(unreadCount)} sin leer)` : 'Notificaciones'}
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
        transitionDuration={reducedMotion ? 0 : 'auto'}
        slotProps={{
          paper: {
            role: 'dialog',
            'aria-labelledby': titleId,
            ref: paperRef,
            sx: (theme) => glassPanel(theme, arrowOffset ?? theme.alexia.layout.touchTarget / 2),
          },
        }}
      >
        <NotificationPanelHeader
          titleId={titleId}
          panelId={panelId}
          unreadCount={unreadCount}
          filter={filter}
          onFilterChange={setFilter}
          markingAll={markAllAsRead.isPending}
          onMarkAll={() => markAllAsRead.mutate()}
        />
        {/* Solo el listado se desplaza: encabezado, pestañas y avisos quedan fijos. */}
        <Box
          id={panelId}
          role="tabpanel"
          aria-labelledby={`${panelId}-${filter}`}
          sx={{ flex: 1, minHeight: 0, overflowY: 'auto', overscrollBehavior: 'contain', p: 1.5 }}
        >
          {error ? (
            <ErrorState error={error} onRetry={() => void refetch()} />
          ) : (
            <NotificationList
              notifications={notifications}
              loading={isPending}
              filter={filter}
              pendingId={setRead.isPending ? setRead.variables.id : null}
              onToggleRead={({ id, read }) => setRead.mutate({ id, read: !read })}
            />
          )}
          <Stack
            direction="row"
            sx={{ flexWrap: 'wrap', alignItems: 'center', gap: 1, pt: 1.5, px: 0.5, '&:empty': { display: 'none' } }}
          >
            {total > notifications.length && (
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                {`Se muestran las ${String(notifications.length)} más recientes de ${String(total)}.`}
              </Typography>
            )}
            {notifications.length > 0 && <DemoDataChip />}
          </Stack>
        </Box>
        <BrowserPushControl
          status={push.status}
          pending={push.pending}
          failed={push.failed}
          onTurnOn={push.turnOn}
          onTurnOff={push.turnOff}
        />
      </Popover>
    </>
  );
}
