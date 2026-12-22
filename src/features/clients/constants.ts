import type { ChipProps } from '@mui/material/Chip';
import type { ClientStatus } from './types';

export const CLIENT_STATUSES: Record<ClientStatus, { label: string; color: ChipProps['color'] }> = {
  prospect: { label: 'Prospecto', color: 'info' },
  active: { label: 'Activo', color: 'success' },
  inactive: { label: 'Inactivo', color: 'default' },
};
