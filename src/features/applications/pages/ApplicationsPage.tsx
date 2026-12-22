import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import Skeleton from '@mui/material/Skeleton';
import TextField from '@mui/material/TextField';
import { usePermissions } from '@features/auth';
import { normalizeText } from '@shared/lib';
import { DemoDataChip, EmptyState, ModulePageLayout, SearchField } from '@shared/ui';
import { ApplicationCard } from '../components/ApplicationCard';
import { CATEGORIES } from '../constants';
import { useApplications } from '../hooks/useApplications';
import type { ApplicationCategory } from '../types';

const ALL = 'all';
const GRID = {
  display: 'grid',
  gap: 2,
  gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 280px), 1fr))',
} as const;

export default function ApplicationsPage() {
  const { can } = usePermissions();
  const { data = [], isPending, error, refetch } = useApplications();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<ApplicationCategory | typeof ALL>(ALL);

  const allowed = data.filter((application) => can(application.requiredPermissions));
  const categories = [...new Set(allowed.map((application) => application.category))];
  const query = normalizeText(search);
  const visible = allowed.filter(
    (application) =>
      (category === ALL || application.category === category) &&
      normalizeText(`${application.name} ${application.description}`).includes(query),
  );

  const clearFilters = () => {
    setSearch('');
    setCategory(ALL);
  };

  const renderEmpty = () => {
    if (isPending || visible.length > 0) return undefined;
    if (allowed.length === 0) {
      return (
        <EmptyState
          title="Aún no tienes aplicaciones"
          description="Solicita acceso al administrador de tu organización."
        />
      );
    }
    return (
      <EmptyState
        title="Ninguna aplicación coincide con tu búsqueda"
        action={
          <Button variant="text" onClick={clearFilters}>
            Quitar filtros
          </Button>
        }
      />
    );
  };

  return (
    <ModulePageLayout
      title="Aplicaciones"
      description="Las herramientas disponibles para tu perfil."
      actions={<DemoDataChip />}
      error={error}
      onRetry={() => void refetch()}
      empty={renderEmpty()}
      filters={
        !error && (
          <>
            <SearchField value={search} onChange={setSearch} placeholder="Buscar aplicaciones" />
            <TextField
              select
              label="Categoría"
              value={category}
              onChange={(event) => setCategory(event.target.value as ApplicationCategory | typeof ALL)}
              sx={{ maxWidth: { sm: 240 } }}
            >
              <MenuItem value={ALL}>Todas</MenuItem>
              {categories.map((value) => (
                <MenuItem key={value} value={value}>
                  {CATEGORIES[value].label}
                </MenuItem>
              ))}
            </TextField>
          </>
        )
      }
    >
      <Box sx={GRID} aria-busy={isPending}>
        {isPending
          ? Array.from({ length: 4 }, (_, i) => <Skeleton key={i} variant="rounded" height={208} />)
          : visible.map((application) => <ApplicationCard key={application.id} {...application} />)}
      </Box>
    </ModulePageLayout>
  );
}
