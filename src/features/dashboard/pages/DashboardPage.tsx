import AppsOutlined from '@mui/icons-material/AppsOutlined';
import FolderOutlined from '@mui/icons-material/FolderOutlined';
import GroupOutlined from '@mui/icons-material/GroupOutlined';
import SmartToyOutlined from '@mui/icons-material/SmartToyOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Link, useNavigate } from 'react-router';
import { CanAccess, usePermissions } from '@features/auth';
import { formatNumber } from '@shared/lib';
import { DemoDataChip, ErrorState, ModulePageLayout, StatCard, type StatCardProps } from '@shared/ui';
import { ActivityFeed } from '../components/ActivityFeed';
import { ActivitySection } from '../components/ActivitySection';
import { WelcomeBanner } from '../components/WelcomeBanner';
import { useDashboardMetrics } from '../hooks/useDashboardMetrics';
import { useRecentActivity } from '../hooks/useRecentActivity';
import { getTrendDirection, type Metric } from '../types';

function getMetricProps(metric: Metric | undefined): Pick<StatCardProps, 'value' | 'trend' | 'trendDirection' | 'description'> {
  if (!metric) return { description: 'Sin información disponible' };
  const { value, change } = metric;
  if (change === undefined) return { value: formatNumber(value), description: 'En tu organización' };
  return {
    value: formatNumber(value),
    trend: `${Math.abs(change)} %`,
    trendDirection: getTrendDirection(change),
    description: 'vs. el mes anterior',
  };
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const { can } = usePermissions();
  const metrics = useDashboardMetrics();
  const recentActivity = useRecentActivity();
  const loading = metrics.isPending;

  return (
    <ModulePageLayout
      title="Panel de control"
      description="Resumen de tu organización y accesos principales."
      actions={<DemoDataChip />}
    >
      <WelcomeBanner
        actions={
          <CanAccess permission="applications:read">
            <Button component={Link} to="/applications">
              Ver aplicaciones
            </Button>
          </CanAccess>
        }
      />

      <Box
        component="section"
        aria-label="Indicadores"
        sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', lg: 'repeat(4, 1fr)' } }}
      >
        <StatCard
          title="Usuarios activos"
          icon={<GroupOutlined />}
          loading={loading}
          onClick={can('users:read') ? () => navigate('/users') : undefined}
          {...getMetricProps(metrics.data?.activeUsers)}
        />
        <StatCard
          title="Aplicaciones disponibles"
          icon={<AppsOutlined />}
          loading={loading}
          onClick={can('applications:read') ? () => navigate('/applications') : undefined}
          {...getMetricProps(metrics.data?.availableApplications)}
        />
        <StatCard
          title="Proyectos activos"
          icon={<FolderOutlined />}
          loading={loading}
          {...getMetricProps(metrics.data?.activeProjects)}
        />
        <StatCard
          title="Agentes de IA"
          icon={<SmartToyOutlined />}
          loading={loading}
          {...getMetricProps(metrics.data?.aiAgents)}
        />
      </Box>

      <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'minmax(0, 3fr) minmax(0, 2fr)' } }}>
        <ActivitySection />
        <Stack component="section" aria-labelledby="recent-activity-title" sx={{ gap: 1.5 }}>
          <Stack sx={{ justifyContent: 'center', minHeight: 44 }}>
            <Typography id="recent-activity-title" variant="h6" component="h2">
              Actividad reciente
            </Typography>
          </Stack>
          <Paper sx={{ flexGrow: 1, p: { xs: 2, sm: 2.5 } }}>
            {recentActivity.error ? (
              <ErrorState error={recentActivity.error} onRetry={() => void recentActivity.refetch()} />
            ) : (
              <ActivityFeed items={recentActivity.data ?? []} loading={recentActivity.isPending} />
            )}
          </Paper>
        </Stack>
      </Box>
    </ModulePageLayout>
  );
}
