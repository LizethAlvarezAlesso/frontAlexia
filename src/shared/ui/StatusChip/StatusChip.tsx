import type { ReactElement } from 'react';
import CheckCircleOutlined from '@mui/icons-material/CheckCircleOutlined';
import ErrorOutlineOutlined from '@mui/icons-material/ErrorOutlineOutlined';
import InfoOutlined from '@mui/icons-material/InfoOutlined';
import RemoveCircleOutlineOutlined from '@mui/icons-material/RemoveCircleOutlineOutlined';
import ScheduleOutlined from '@mui/icons-material/ScheduleOutlined';
import Chip from '@mui/material/Chip';

export type StatusTone = 'success' | 'warning' | 'error' | 'info' | 'neutral';

const TONES: Record<StatusTone, { color: string; icon: ReactElement }> = {
  success: { color: 'statusText.success', icon: <CheckCircleOutlined /> },
  warning: { color: 'statusText.warning', icon: <ScheduleOutlined /> },
  error: { color: 'statusText.error', icon: <ErrorOutlineOutlined /> },
  info: { color: 'primary.main', icon: <InfoOutlined /> },
  neutral: { color: 'text.secondary', icon: <RemoveCircleOutlineOutlined /> },
};

export interface StatusChipProps {
  label: string;
  tone: StatusTone;
}

/** Estado con texto, icono y color: nunca depende solo del color. */
export function StatusChip({ label, tone }: StatusChipProps) {
  const { color, icon } = TONES[tone];
  return (
    <Chip
      size="small"
      variant="outlined"
      label={label}
      icon={icon}
      sx={{ color, fontWeight: 500, borderColor: 'divider', '& .MuiChip-icon': { color: 'inherit' } }}
    />
  );
}
