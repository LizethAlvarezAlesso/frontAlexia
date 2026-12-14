import Chip, { type ChipProps } from '@mui/material/Chip';
import type { ClienteEstatus } from '../types';

const config: Record<ClienteEstatus, { label: string; color: ChipProps['color'] }> = {
  prospecto: { label: 'Prospecto', color: 'info' },
  activo: { label: 'Activo', color: 'success' },
  inactivo: { label: 'Inactivo', color: 'default' },
};

export const estatusOptions = (Object.keys(config) as ClienteEstatus[]).map((value) => ({
  value,
  label: config[value].label,
}));

export function ClienteEstatusChip({ estatus }: { estatus: ClienteEstatus }) {
  const { label, color } = config[estatus];
  return <Chip size="small" label={label} color={color} variant="outlined" />;
}
