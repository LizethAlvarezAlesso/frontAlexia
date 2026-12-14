import GroupOutlined from '@mui/icons-material/GroupOutlined';
import TrendingUp from '@mui/icons-material/TrendingUp';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import { Link } from 'react-router';
import { useClientes } from '@features/clientes'; // otra feature: SOLO por su index
import { useAuth } from '@features/auth';
import { PageHeader } from '@shared/ui';
import { StatCard } from '../components/StatCard';

export default function DashboardPage() {
  const { user } = useAuth();
  const { data, isLoading } = useClientes({ page: 0, pageSize: 1 });

  return (
    <>
      <PageHeader
        title={`Hola, ${user?.name ?? ''}`}
        subtitle="Resumen general"
        actions={
          <Button component={Link} to="/clientes" variant="outlined">
            Ver clientes
          </Button>
        }
      />
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <StatCard label="Clientes registrados" value={data?.total} loading={isLoading} icon={<GroupOutlined />} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <StatCard label="Conversión del mes" value="—" icon={<TrendingUp />} />
        </Grid>
      </Grid>
    </>
  );
}
