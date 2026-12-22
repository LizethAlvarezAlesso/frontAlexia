import { useId } from 'react';
import NotificationsActiveOutlined from '@mui/icons-material/NotificationsActiveOutlined';
import NotificationsOffOutlined from '@mui/icons-material/NotificationsOffOutlined';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import Typography from '@mui/material/Typography';
import type { BrowserPushStatus } from '../hooks/useBrowserPush';

interface BrowserPushControlProps {
  status: BrowserPushStatus;
  pending: boolean;
  failed: boolean;
  onTurnOn: () => void;
  onTurnOff: () => void;
}

const DESCRIPTION: Record<Exclude<BrowserPushStatus, 'unavailable'>, string> = {
  on: 'Recibirás avisos aunque Alexia no esté abierta, mientras tu sesión siga activa.',
  off: 'Actívalos para recibir avisos aunque Alexia no esté abierta.',
  blocked: 'Bloqueaste los avisos de este sitio. Puedes permitirlos desde la configuración del navegador.',
};

/** Encender o apagar los avisos del sistema en este navegador (la bandeja no cambia). */
export function BrowserPushControl({ status, pending, failed, onTurnOn, onTurnOff }: BrowserPushControlProps) {
  const labelId = useId();
  const descriptionId = useId();
  if (status === 'unavailable') return null;
  const on = status === 'on';
  const Icon = on ? NotificationsActiveOutlined : NotificationsOffOutlined;

  return (
    <Stack
      direction="row"
      sx={{ alignItems: 'flex-start', gap: 1.5, px: 2, py: 1.25, borderBottom: 1, borderColor: 'divider' }}
    >
      <Icon fontSize="small" sx={{ mt: 0.25, color: on ? 'primary.main' : 'text.secondary' }} aria-hidden />
      <Stack sx={{ flex: 1, minWidth: 0 }}>
        <Typography id={labelId} variant="body2" sx={{ fontWeight: 600 }}>
          Avisos en este navegador
        </Typography>
        <Typography id={descriptionId} variant="caption" sx={{ color: 'text.secondary' }}>
          {DESCRIPTION[status]}
        </Typography>
        {failed && (
          <Typography variant="caption" role="alert" sx={{ color: 'error.main' }}>
            No pudimos activar los avisos. Inténtalo de nuevo.
          </Typography>
        )}
      </Stack>
      {status !== 'blocked' && (
        <Switch
          checked={on}
          disabled={pending}
          onChange={(_, checked) => (checked ? onTurnOn() : onTurnOff())}
          slotProps={{ input: { 'aria-labelledby': labelId, 'aria-describedby': descriptionId } }}
        />
      )}
    </Stack>
  );
}
