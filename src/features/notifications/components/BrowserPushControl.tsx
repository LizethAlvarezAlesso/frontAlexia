import { useId } from 'react';
import NotificationsActiveOutlined from '@mui/icons-material/NotificationsActiveOutlined';
import NotificationsOffOutlined from '@mui/icons-material/NotificationsOffOutlined';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import Typography from '@mui/material/Typography';
import type { BrowserPushStatus } from '../hooks/useBrowserPush';
import { glassDivider } from './notificationPanel.styles';

interface BrowserPushControlProps {
  status: BrowserPushStatus;
  pending: boolean;
  failed: boolean;
  onTurnOn: () => void;
  onTurnOff: () => void;
}

const DESCRIPTION: Record<BrowserPushStatus, string> = {
  checking: 'Recibe avisos fuera de Alexia.',
  on: 'Recibe avisos fuera de Alexia.',
  off: 'Recibe avisos fuera de Alexia.',
  prompt: 'Recibe avisos fuera de Alexia. El navegador te pedirá permiso.',
  blocked: 'Bloqueados en este navegador. Permítelos desde la configuración del sitio.',
  unsupported: 'Este navegador no admite avisos.',
  unconfigured: 'Servicio no disponible por ahora.',
};

/** Solo estos estados permiten usar el interruptor. */
const SWITCHABLE: ReadonlySet<BrowserPushStatus> = new Set(['on', 'off', 'prompt']);

/**
 * Avisos del sistema en este navegador. No pide permiso por sí solo: solo al activar el
 * interruptor. La bandeja funciona igual con o sin avisos.
 */
export function BrowserPushControl({ status, pending, failed, onTurnOn, onTurnOff }: BrowserPushControlProps) {
  const labelId = useId();
  const descriptionId = useId();
  const on = status === 'on';
  const Icon = on ? NotificationsActiveOutlined : NotificationsOffOutlined;

  return (
    <Stack
      direction="row"
      aria-busy={pending || status === 'checking'}
      sx={(theme) => ({ flexShrink: 0, alignItems: 'center', gap: 1.5, px: 2, py: 1.25, borderTop: glassDivider(theme) })}
    >
      <Icon fontSize="small" aria-hidden sx={{ color: on ? 'primary.main' : 'text.secondary' }} />
      <Stack sx={{ flex: 1, minWidth: 0 }}>
        <Typography id={labelId} variant="body2" sx={{ fontWeight: 600 }}>
          Avisos del navegador
        </Typography>
        <Typography id={descriptionId} variant="caption" sx={{ color: 'text.secondary' }}>
          {pending ? 'Actualizando…' : DESCRIPTION[status]}
        </Typography>
        {failed && (
          <Typography variant="caption" role="alert" sx={{ color: 'error.main' }}>
            No pudimos activar los avisos. Inténtalo de nuevo.
          </Typography>
        )}
      </Stack>
      <Switch
        checked={on}
        disabled={pending || !SWITCHABLE.has(status)}
        onChange={(_, checked) => (checked ? onTurnOn() : onTurnOff())}
        slotProps={{ input: { 'aria-labelledby': labelId, 'aria-describedby': descriptionId } }}
      />
    </Stack>
  );
}
