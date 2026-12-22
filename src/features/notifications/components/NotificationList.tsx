import DoneAllOutlined from '@mui/icons-material/DoneAllOutlined';
import NotificationsNoneOutlined from '@mui/icons-material/NotificationsNoneOutlined';
import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import { EmptyState } from '@shared/ui';
import type { AppNotification, NotificationStatusFilter } from '../types';
import { NotificationItem } from './NotificationItem';
import { notificationCard } from './notificationPanel.styles';

interface NotificationListProps {
  notifications: AppNotification[];
  loading?: boolean;
  /** Filtro activo: cambia el mensaje cuando no hay nada que mostrar. */
  filter?: NotificationStatusFilter;
  /** Id de la notificación que se está actualizando, si hay alguna. */
  pendingId?: number | null;
  onToggleRead?: (notification: AppNotification) => void;
}

const EMPTY = {
  all: { icon: <NotificationsNoneOutlined fontSize="large" />, title: 'No tienes notificaciones', description: 'Aquí aparecerán los avisos sobre tu cuenta.' },
  unread: { icon: <DoneAllOutlined fontSize="large" />, title: 'Estás al día', description: 'No tienes notificaciones sin leer.' },
} as const;

/** Listado de tarjetas, con sus estados de carga y vacío. */
export function NotificationList({
  notifications,
  loading = false,
  filter = 'all',
  pendingId = null,
  onToggleRead,
}: NotificationListProps) {
  if (loading) {
    return (
      <Stack aria-busy aria-label="Cargando notificaciones" sx={{ gap: 1, p: 0 }}>
        {[1, 2, 3].map((row) => (
          // Mismas medidas que una tarjeta real, para que nada salte al cargar.
          <Stack key={row} direction="row" sx={(theme) => ({ ...notificationCard(theme, false), gap: 1.5 })}>
            <Skeleton variant="rounded" width={40} height={40} sx={{ borderRadius: '10px', flexShrink: 0 }} />
            <Box sx={{ flex: 1 }}>
              <Skeleton width="60%" />
              <Skeleton width="95%" />
              <Skeleton width="30%" />
            </Box>
          </Stack>
        ))}
      </Stack>
    );
  }

  if (notifications.length === 0) {
    const empty = EMPTY[filter];
    return <EmptyState icon={empty.icon} title={empty.title} description={empty.description} />;
  }

  return (
    <Stack component="ul" aria-label="Notificaciones" sx={{ m: 0, p: 0, listStyle: 'none', gap: 1 }}>
      {notifications.map((notification) => (
        <NotificationItem
          key={notification.id}
          notification={notification}
          pending={pendingId === notification.id}
          onToggleRead={onToggleRead}
        />
      ))}
    </Stack>
  );
}
