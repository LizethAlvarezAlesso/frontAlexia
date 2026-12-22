import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { getInitials } from '@shared/lib';
import { StatusChip, type StatusTone } from '@shared/ui';
import type { UserAccess, UserOption } from '../../types';
import { UserPicker } from '../UserPicker';

const ACCOUNT_STATUSES: Record<string, { label: string; tone: StatusTone }> = {
  active: { label: 'Activa', tone: 'success' },
  pending: { label: 'Pendiente', tone: 'warning' },
  suspended: { label: 'Suspendida', tone: 'error' },
  inactive: { label: 'Inactiva', tone: 'neutral' },
  deleted: { label: 'Eliminada', tone: 'neutral' },
};

interface UserContextCardProps {
  value: UserOption | null;
  onChange: (user: UserOption | null) => void;
  /** Datos de la persona elegida, cuando ya llegaron. */
  user?: UserAccess['user'];
}

/** Persona cuyo acceso se consulta: buscador y, una vez elegida, su identidad y estado. */
export function UserContextCard({ value, onChange, user }: UserContextCardProps) {
  const status = user ? ACCOUNT_STATUSES[user.status.toLowerCase()] : undefined;
  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Stack direction={{ xs: 'column', md: 'row' }} sx={{ gap: 2, alignItems: { md: 'center' }, justifyContent: 'space-between' }}>
        <Box sx={{ flex: '0 1 480px', minWidth: 0 }}>
          <UserPicker value={value} onChange={onChange} />
        </Box>
        {user && (
          <Stack direction="row" sx={{ gap: 1.5, alignItems: 'center', minWidth: 0 }}>
            <Avatar sx={{ bgcolor: 'primary.main', color: 'primary.contrastText' }} aria-hidden>
              {getInitials(user.displayName)}
            </Avatar>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="subtitle1" component="p" sx={{ fontWeight: 600 }} noWrap>
                {user.displayName}
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', overflowWrap: 'anywhere' }}>
                {user.email}
              </Typography>
            </Box>
            <StatusChip label={status?.label ?? user.status} tone={status?.tone ?? 'neutral'} variant="soft" />
          </Stack>
        )}
      </Stack>
    </Paper>
  );
}
