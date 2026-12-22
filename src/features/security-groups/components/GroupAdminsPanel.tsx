import { useState } from 'react';
import EventOutlined from '@mui/icons-material/EventOutlined';
import ManageAccountsOutlined from '@mui/icons-material/ManageAccountsOutlined';
import RemoveModeratorOutlined from '@mui/icons-material/RemoveModeratorOutlined';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import { formatDate } from '@shared/lib';
import {
  ConfirmDialog,
  DataTable,
  ErrorState,
  StatusChip,
  useNotify,
  type ColumnDef,
} from '@shared/ui';
import { ACCOUNT_STATUSES, GROUP_PAGE_SIZE_MAX } from '../constants';
import { useRemoveAdmin, useSetAdmin } from '../hooks/useSecurityGroupMutations';
import { useGroupAdmins, useGroupMembers } from '../hooks/useSecurityGroups';
import { toValidUntil, type AdminFormValues } from '../schemas/securityGroup.schema';
import type { GroupAdmin, SecurityGroup } from '../types';
import { securityGroupErrorMessage } from '../utils/securityGroupError.utils';
import { DelegateAdminDrawer } from './delegated-admins/DelegateAdminDrawer';
import { PersonCell } from './PersonCell';
import { SectionHeader } from './SectionHeader';

const columns: ColumnDef<GroupAdmin>[] = [
  {
    id: 'displayName',
    accessorKey: 'displayName',
    header: 'Administrador delegado',
    renderCell: ({ row }) => <PersonCell name={row.displayName} email={row.email} />,
  },
  {
    id: 'status',
    accessorKey: 'status',
    header: 'Cuenta',
    hideBelow: 'sm',
    renderCell: ({ row }) => (
      <StatusChip
        {...(ACCOUNT_STATUSES[row.status] ?? { label: row.status, tone: 'neutral' as const })}
        variant="soft"
      />
    ),
  },
  {
    id: 'validFrom',
    accessorKey: 'validFrom',
    header: 'Asignado desde',
    hideBelow: 'md',
    formatValue: ({ row }) => formatDate(row.validFrom),
  },
  {
    id: 'validUntil',
    accessorKey: 'validUntil',
    header: 'Hasta',
    formatValue: ({ row }) => (row.validUntil ? formatDate(row.validUntil) : 'Sin vencimiento'),
  },
];

/** Administradores delegados. Solo quien puede delegar (`canDelegate`) los designa o revoca. */
export function GroupAdminsPanel({ group }: { group: SecurityGroup }) {
  const notify = useNotify();
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [dialog, setDialog] = useState<{ admin?: GroupAdmin }>();
  const [revoking, setRevoking] = useState<GroupAdmin>();
  const canDelegate = group.capabilities.canDelegate;

  const admins = useGroupAdmins(group.id, { page, pageSize, search: '' });
  // Candidatos para designar: los integrantes del grupo (solo al abrir el diálogo).
  const members = useGroupMembers(group.id, { page: 0, pageSize: GROUP_PAGE_SIZE_MAX, search: '' }, dialog !== undefined);
  const setAdmin = useSetAdmin(group.id);
  const removeAdmin = useRemoveAdmin(group.id);

  const closeDialog = () => {
    setAdmin.reset();
    setDialog(undefined);
  };

  const handleSubmit = ({ userId, validUntil }: AdminFormValues) => {
    const renewing = dialog?.admin !== undefined;
    setAdmin.mutate(
      { userId: dialog?.admin?.userId ?? userId, validUntil: toValidUntil(validUntil) },
      {
        onSuccess: () => {
          notify(renewing ? 'Vigencia actualizada' : 'Administrador designado');
          closeDialog();
        },
      },
    );
  };

  return (
    <Stack sx={{ gap: 2 }}>
      <SectionHeader
        title="Administradores delegados"
        description="Integrantes que administran el acceso de los demás dentro de este grupo."
        count={admins.data?.total ?? group.adminCount}
        countLabel={(total) => `${total} administradores delegados`}
      />
      <Alert severity="info" variant="outlined">
        Un administrador delegado asigna a los integrantes los roles y permisos del catálogo autorizado del grupo, crea
        cuentas nuevas en el grupo y retira integrantes. No agrega personas que ya existen, no niega permisos y no
        administra cuentas (estado, contraseña o baja).
      </Alert>

      <DataTable<GroupAdmin>
        ariaLabel={`Administradores delegados de ${group.name}`}
        columns={columns}
        data={admins.data?.items}
        totalRows={admins.data?.total}
        getRowId={(admin) => admin.userId}
        getRowLabel={(admin) => admin.displayName}
        paginationMode="server"
        headerMode="smart"
        {...(canDelegate && {
          addActions: [
            {
              label: 'Delegar administración',
              icon: <ManageAccountsOutlined fontSize="small" />,
              disabled: !group.isActive,
              disabledReason: 'El grupo está inactivo: actívalo para delegar su administración',
              onClick: () => setDialog({}),
            },
          ],
        })}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        rowsPerPageOptions={[10, 25, 50]}
        loading={admins.isLoading}
        refreshing={admins.isFetching}
        error={admins.error}
        renderErrorState={({ error, onRetry }) => <ErrorState error={error} onRetry={onRetry} />}
        onRetry={() => void admins.refetch()}
        emptyMessage="El grupo aún no tiene administradores delegados"
        {...(canDelegate && {
          rowActionsHeader: 'Opciones',
          getRowActions: ({ row }) => [
            {
              label: 'Cambiar vigencia',
              icon: <EventOutlined fontSize="small" />,
              onClick: () => setDialog({ admin: row }),
            },
            {
              label: 'Revocar nombramiento',
              icon: <RemoveModeratorOutlined fontSize="small" />,
              variant: 'destructive' as const,
              onClick: () => setRevoking(row),
            },
          ],
        })}
      />

      <DelegateAdminDrawer
        open={dialog !== undefined}
        admin={dialog?.admin}
        members={members.data?.items ?? []}
        loadingMembers={members.isLoading}
        currentAdminIds={new Set((admins.data?.items ?? []).map((admin) => admin.userId))}
        saving={setAdmin.isPending}
        error={setAdmin.error}
        onClose={closeDialog}
        onSubmit={handleSubmit}
      />

      {revoking && (
        <ConfirmDialog
          open
          title="Revocar nombramiento"
          message={`${revoking.displayName} dejará de administrar ${group.name}. No sale del grupo: sigue siendo integrante con el acceso que tiene.`}
          confirmLabel="Revocar"
          destructive
          loading={removeAdmin.isPending}
          onConfirm={() =>
            removeAdmin.mutate(revoking.userId, {
              onSuccess: () => {
                notify('Nombramiento revocado');
                setRevoking(undefined);
              },
              onError: (cause) => notify(securityGroupErrorMessage(cause), 'error'),
            })
          }
          onClose={() => setRevoking(undefined)}
        />
      )}
    </Stack>
  );
}
