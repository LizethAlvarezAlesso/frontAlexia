import { useState } from 'react';
import KeyOutlined from '@mui/icons-material/KeyOutlined';
import PersonAddAlt1Outlined from '@mui/icons-material/PersonAddAlt1Outlined';
import PersonAddOutlined from '@mui/icons-material/PersonAddOutlined';
import PersonRemoveOutlined from '@mui/icons-material/PersonRemoveOutlined';
import Box from '@mui/material/Box';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import { useAuth } from '@features/auth';
import { useDebounce } from '@shared/hooks';
import { formatDate } from '@shared/lib';
import {
  ConfirmDialog,
  DataTable,
  ErrorState,
  RowActionsMenu,
  SearchField,
  StatusChip,
  useNotify,
  type ColumnDef,
  type RowAction,
} from '@shared/ui';
import { ACCOUNT_STATUSES, GROUP_PAGE_SIZE_MAX } from '../constants';
import { useAddMember, useCreateMemberAccount, useRemoveMember } from '../hooks/useSecurityGroupMutations';
import { useGroupAdmins, useGroupMembers } from '../hooks/useSecurityGroups';
import type { GroupMember, SecurityGroup } from '../types';
import { securityGroupErrorMessage } from '../utils/securityGroupError.utils';
import { AddMemberDrawer } from './members/AddMemberDrawer';
import { NewMemberAccountDrawer } from './members/NewMemberAccountDrawer';
import { MemberAccessDialog } from './MemberAccessDialog';
import { PersonCell } from './PersonCell';
import { SectionHeader } from './SectionHeader';

const columns: ColumnDef<GroupMember>[] = [
  {
    id: 'displayName',
    accessorKey: 'displayName',
    header: 'Usuario',
    renderCell: ({ row }) => <PersonCell name={row.displayName} email={row.email} />,
  },
  {
    id: 'status',
    accessorKey: 'status',
    header: 'Cuenta',
    renderCell: ({ row }) => (
      <StatusChip {...(ACCOUNT_STATUSES[row.status] ?? { label: row.status, tone: 'neutral' as const })} />
    ),
  },
  {
    id: 'roles',
    header: 'Roles en el grupo',
    hideBelow: 'md',
    formatValue: ({ row }) => (row.roleIds.length === 0 ? 'Sin roles' : String(row.roleIds.length)),
  },
  {
    id: 'addedAt',
    accessorKey: 'addedAt',
    header: 'Integrante desde',
    hideBelow: 'sm',
    formatValue: ({ row }) => formatDate(row.addedAt),
  },
];

/**
 * Integrantes del grupo. Solo TI (`canManage`) agrega personas que ya existen. TI o un delegado
 * del grupo (`canAdminister`) crea cuentas nuevas en el grupo, retira integrantes y administra su
 * acceso. Un delegado no retira a quien administra el grupo (ni a sí mismo); el backend lo valida.
 */
export function GroupMembersPanel({ group }: { group: SecurityGroup }) {
  const notify = useNotify();
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);
  const [adding, setAdding] = useState(false);
  const [creating, setCreating] = useState(false);
  const [removing, setRemoving] = useState<GroupMember>();
  const canManage = group.capabilities.canManage;
  const canAdminister = group.capabilities.canAdminister;
  const { user: currentUser } = useAuth();
  const [accessFor, setAccessFor] = useState<GroupMember>();

  // Para un delegado: quienes administran el grupo no se pueden retirar desde aquí.
  const admins = useGroupAdmins(group.id, { page: 0, pageSize: GROUP_PAGE_SIZE_MAX, search: '' }, canAdminister && !canManage);
  const adminIds = new Set((admins.data?.items ?? []).map((admin) => admin.userId));
  const canRemove = (member: GroupMember) =>
    canManage || (canAdminister && admins.data !== undefined && member.userId !== currentUser?.id && !adminIds.has(member.userId));

  const actionsFor = (member: GroupMember): RowAction[] => [
    ...(canAdminister
      ? [{ label: 'Administrar acceso', icon: <KeyOutlined fontSize="small" />, onClick: () => setAccessFor(member) }]
      : []),
    ...(canRemove(member)
      ? [
          {
            label: 'Retirar del grupo',
            icon: <PersonRemoveOutlined fontSize="small" />,
            destructive: true,
            onClick: () => setRemoving(member),
          },
        ]
      : []),
  ];

  const members = useGroupMembers(group.id, { page, pageSize, search: debouncedSearch });
  const addMember = useAddMember(group.id);
  const removeMember = useRemoveMember(group.id);
  const createAccount = useCreateMemberAccount(group.id);

  const closeCreate = () => {
    createAccount.reset();
    setCreating(false);
  };

  const closeAdd = () => {
    addMember.reset();
    setAdding(false);
  };

  return (
    <Stack sx={{ gap: 2 }}>
      <SectionHeader
        title="Integrantes"
        description="Personas del grupo. Retirar a alguien del grupo no elimina su cuenta del sistema."
        count={members.data?.total ?? group.memberCount}
        countLabel={(total) => `${total} integrantes`}
        action={
          canAdminister && (
            <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 1 }}>
              {canManage && (
                <Button
                  variant="outlined"
                  startIcon={<PersonAddOutlined />}
                  onClick={() => setAdding(true)}
                  disabled={!group.isActive}
                >
                  Agregar integrante
                </Button>
              )}
              <Button startIcon={<PersonAddAlt1Outlined />} onClick={() => setCreating(true)} disabled={!group.isActive}>
                Nueva persona
              </Button>
            </Stack>
          )
        }
      />
      {canAdminister && !group.isActive && (
        <Alert severity="info">El grupo está inactivo: actívalo para agregar integrantes.</Alert>
      )}
      <Box sx={{ maxWidth: { sm: 420 } }}>
        <SearchField
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(0);
          }}
          placeholder="Buscar por nombre o correo"
        />
      </Box>

      <DataTable<GroupMember>
        ariaLabel={`Integrantes de ${group.name}`}
        columns={columns}
        data={members.data?.items}
        totalRows={members.data?.total}
        getRowId={(member) => member.userId}
        getRowLabel={(member) => member.displayName}
        paginationMode="server"
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        rowsPerPageOptions={[10, 25, 50]}
        loading={members.isLoading}
        refreshing={members.isFetching}
        error={members.error}
        renderErrorState={({ error, onRetry }) => <ErrorState error={error} onRetry={onRetry} />}
        onRetry={() => void members.refetch()}
        emptyMessage={debouncedSearch.trim() ? 'Ningún integrante coincide con la búsqueda' : 'El grupo aún no tiene integrantes'}
        {...((canManage || canAdminister) && {
          rowActionsHeader: 'Acciones',
          rowActions: ({ row }) => <RowActionsMenu label={row.displayName} actions={actionsFor(row)} />,
        })}
      />

      <MemberAccessDialog
        group={group}
        member={accessFor}
        isSelf={accessFor !== undefined && currentUser?.id === accessFor.userId}
        onClose={() => setAccessFor(undefined)}
      />

      <AddMemberDrawer
        open={adding}
        groupId={group.id}
        groupName={group.name}
        saving={addMember.isPending}
        error={addMember.error}
        onClose={closeAdd}
        onSubmit={(user) =>
          addMember.mutate(user.id, {
            onSuccess: () => {
              notify('Integrante agregado');
              closeAdd();
            },
          })
        }
      />

      <NewMemberAccountDrawer
        open={creating}
        groupName={group.name}
        saving={createAccount.isPending}
        error={createAccount.error}
        onClose={closeCreate}
        onSubmit={(values) =>
          createAccount.mutate(values, {
            onSuccess: () => {
              notify('Cuenta creada e incorporada al grupo');
              closeCreate();
            },
          })
        }
      />

      {removing && (
        <ConfirmDialog
          open
          title="Retirar del grupo"
          message={`${removing.displayName} perderá los roles y excepciones que tiene en ${group.name} y, si lo administra, su nombramiento. Su cuenta no se elimina y su acceso fuera del grupo no cambia.`}
          confirmLabel="Retirar"
          destructive
          loading={removeMember.isPending}
          onConfirm={() =>
            removeMember.mutate(removing.userId, {
              onSuccess: () => {
                notify('Integrante retirado');
                setRemoving(undefined);
              },
              onError: (cause) => notify(securityGroupErrorMessage(cause), 'error'),
            })
          }
          onClose={() => setRemoving(undefined)}
        />
      )}
    </Stack>
  );
}
