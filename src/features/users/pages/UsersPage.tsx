import { useState } from 'react';
import PersonAddOutlined from '@mui/icons-material/PersonAddOutlined';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import { CanAccess } from '@features/auth';
import { useDebounce } from '@shared/hooks';
import { DemoDataChip, ModulePageLayout, SearchField, useNotify, type TableFilter, type TableSort } from '@shared/ui';
import { UsersTable } from '../components/UsersTable';
import { useUsers } from '../hooks/useUsers';
import type { OrganizationUser } from '../types';

/** Módulo de ejemplo: muestra cómo se compone una pantalla administrativa. */
export default function UsersPage() {
  const notify = useNotify();
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [filters, setFilters] = useState<TableFilter[]>([]);
  const [sorting, setSorting] = useState<TableSort[]>([]);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);

  const { data, isLoading, isFetching, error, refetch } = useUsers({
    page,
    pageSize,
    filters,
    sorting,
    search: debouncedSearch,
  });

  const copyEmail = async ({ email }: OrganizationUser) => {
    try {
      await navigator.clipboard.writeText(email);
      notify('Correo copiado');
    } catch {
      notify('No se pudo copiar el correo', 'error');
    }
  };

  return (
    <ModulePageLayout
      title="Usuarios"
      description="Consulta las personas con acceso a la plataforma."
      actions={
        <>
          <DemoDataChip />
          <CanAccess permission="users:create">
            <Tooltip title="Disponible cuando el backend permita crear usuarios">
              <span>
                <Button startIcon={<PersonAddOutlined />} disabled>
                  Nuevo usuario
                </Button>
              </span>
            </Tooltip>
          </CanAccess>
        </>
      }
      filters={
        <SearchField
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(0);
          }}
          placeholder="Buscar por nombre o correo"
        />
      }
    >
      <UsersTable
        users={data?.items}
        total={data?.total}
        page={page}
        pageSize={pageSize}
        filters={filters}
        sorting={sorting}
        loading={isLoading}
        refreshing={isFetching}
        error={error}
        isSearching={debouncedSearch.trim() !== ''}
        onRetry={() => void refetch()}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        onFiltersChange={setFilters}
        onSortingChange={setSorting}
        onCopyEmail={(user) => void copyEmail(user)}
      />
    </ModulePageLayout>
  );
}
