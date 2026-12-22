import DoneAllOutlined from '@mui/icons-material/DoneAllOutlined';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import type { NotificationStatusFilter } from '../types';
import { glassDivider } from './notificationPanel.styles';

interface NotificationPanelHeaderProps {
  titleId: string;
  /** Id del listado que muestra la pestaña activa (tabpanel). */
  panelId: string;
  unreadCount: number;
  filter: NotificationStatusFilter;
  onFilterChange: (filter: NotificationStatusFilter) => void;
  markingAll: boolean;
  onMarkAll: () => void;
}

/** Franja fija del panel: título, «Marcar todas» y los filtros Todas / Sin leer. */
export function NotificationPanelHeader({
  titleId,
  panelId,
  unreadCount,
  filter,
  onFilterChange,
  markingAll,
  onMarkAll,
}: NotificationPanelHeaderProps) {
  return (
    <Stack sx={(theme) => ({ flexShrink: 0, px: 2, pt: 2, borderBottom: glassDivider(theme) })}>
      <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
        <Typography id={titleId} variant="h6" component="h2" sx={{ fontWeight: 700 }}>
          Notificaciones
        </Typography>
        <Tooltip title="Marcar todas como leídas">
          <span>
            <Button
              size="small"
              variant="text"
              startIcon={<DoneAllOutlined />}
              aria-label="Marcar todas como leídas"
              loading={markingAll}
              disabled={unreadCount === 0}
              onClick={onMarkAll}
              sx={{ fontWeight: 600 }}
            >
              Marcar todas
            </Button>
          </span>
        </Tooltip>
      </Stack>
      <Tabs
        value={filter}
        onChange={(_, value: NotificationStatusFilter) => onFilterChange(value)}
        aria-label="Filtrar notificaciones"
        sx={{
          minHeight: 40,
          mt: 0.5,
          '& .MuiTab-root': { minHeight: 40, minWidth: 0, px: 1.5, textTransform: 'none', fontWeight: 600 },
          '& .MuiTabs-indicator': { height: 2, borderRadius: 1 },
        }}
      >
        <Tab label="Todas" value="all" id={`${panelId}-all`} aria-controls={panelId} />
        <Tab label={unreadCount > 0 ? `Sin leer (${String(unreadCount)})` : 'Sin leer'} value="unread"
          id={`${panelId}-unread`}
          aria-controls={panelId}
        />
      </Tabs>
    </Stack>
  );
}
