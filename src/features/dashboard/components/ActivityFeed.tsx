import type { ReactNode } from 'react';
import AppsOutlined from '@mui/icons-material/AppsOutlined';
import DnsOutlined from '@mui/icons-material/DnsOutlined';
import PersonOutlined from '@mui/icons-material/PersonOutlined';
import ShieldOutlined from '@mui/icons-material/ShieldOutlined';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router';
import { CanAccess } from '@features/auth';
import { formatRelativeTime } from '@shared/lib';
import { EmptyState, StatusChip } from '@shared/ui';
import type { ActivityItem, ActivityType } from '../types';

const TYPES: Record<ActivityType, { label: string; icon: ReactNode }> = {
  user: { label: 'Usuarios', icon: <PersonOutlined fontSize="small" /> },
  application: { label: 'Aplicaciones', icon: <AppsOutlined fontSize="small" /> },
  security: { label: 'Seguridad', icon: <ShieldOutlined fontSize="small" /> },
  system: { label: 'Sistema', icon: <DnsOutlined fontSize="small" /> },
};

const SKELETON_ROWS = 4;

interface ActivityFeedProps {
  items: ActivityItem[];
  loading?: boolean;
}

export function ActivityFeed({ items, loading = false }: ActivityFeedProps) {
  if (loading) {
    return (
      <Stack aria-busy sx={{ gap: 2.5 }}>
        {Array.from({ length: SKELETON_ROWS }, (_, i) => (
          <Stack key={i} direction="row" sx={{ gap: 1.5 }}>
            <Skeleton variant="circular" width={36} height={36} />
            <Box sx={{ flexGrow: 1 }}>
              <Skeleton width="50%" />
              <Skeleton width="80%" />
            </Box>
          </Stack>
        ))}
      </Stack>
    );
  }

  if (items.length === 0) return <EmptyState title="Sin actividad reciente" />;

  return (
    <Stack component="ul" sx={{ gap: 2.5, m: 0, p: 0, listStyle: 'none' }}>
      {items.map(({ id, type, title, description, occurredAt, status, action }) => (
        <Stack key={id} component="li" direction="row" sx={{ gap: 1.5 }}>
          <Box
            aria-hidden
            sx={{
              display: 'grid',
              placeItems: 'center',
              flexShrink: 0,
              width: 36,
              height: 36,
              borderRadius: '50%',
              border: 1,
              borderColor: 'divider',
              color: 'primary.main',
            }}
          >
            {TYPES[type].icon}
          </Box>
          <Box sx={{ minWidth: 0, flexGrow: 1 }}>
            <Stack
              direction="row"
              sx={{ flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', columnGap: 1, rowGap: 0.5 }}
            >
              <Typography variant="subtitle2">{title}</Typography>
              <StatusChip {...status} />
            </Stack>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {description}
            </Typography>
            <Typography variant="caption" component="div" sx={{ mt: 0.25, color: 'text.secondary' }}>
              {TYPES[type].label} · <time dateTime={occurredAt}>{formatRelativeTime(occurredAt)}</time>
              {action && (
                <CanAccess permission={action.permission}>
                  {' · '}
                  <Link component={RouterLink} to={action.to}>
                    {action.label}
                  </Link>
                </CanAccess>
              )}
            </Typography>
          </Box>
        </Stack>
      ))}
    </Stack>
  );
}
