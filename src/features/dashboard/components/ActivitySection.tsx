import { useState } from 'react';
import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { EmptyState, ErrorState } from '@shared/ui';
import { useActivity } from '../hooks/useActivity';
import { ACTIVITY_PERIODS, type ActivityPeriod } from '../types';
import { ActivityChart } from './ActivityChart';

export function ActivitySection() {
  const [period, setPeriod] = useState<ActivityPeriod>(30);
  const { data, isPending, isPlaceholderData, error, refetch } = useActivity(period);

  const renderContent = () => {
    if (error) return <ErrorState error={error} onRetry={() => void refetch()} />;
    if (isPending) return <Skeleton variant="rounded" height={284} />;
    if (data.length === 0) return <EmptyState title="Sin actividad en este periodo" />;
    return <ActivityChart points={data} label="Eventos por día" isUpdating={isPlaceholderData} />;
  };

  return (
    <Stack component="section" aria-labelledby="activity-title" sx={{ gap: 1.5, height: '100%' }}>
      <Stack
        direction="row"
        sx={{ flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 1, minHeight: 44 }}
      >
        <Typography id="activity-title" variant="h6" component="h2">
          Actividad de la plataforma
        </Typography>
        <ToggleButtonGroup
          exclusive
          size="small"
          color="primary"
          value={period}
          onChange={(_, next: ActivityPeriod | null) => next && setPeriod(next)}
          aria-label="Periodo"
        >
          {ACTIVITY_PERIODS.map((days) => (
            <ToggleButton
              key={days}
              value={days}
              aria-label={`Últimos ${days} días`}
              sx={(theme) => ({ px: 1.5, minHeight: { xs: theme.alexia.layout.touchTarget, md: 36 } })}
            >
              {days} días
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Stack>
      <Paper sx={{ display: 'flex', flexDirection: 'column', flexGrow: 1, p: { xs: 2, sm: 2.5 } }}>{renderContent()}</Paper>
    </Stack>
  );
}
