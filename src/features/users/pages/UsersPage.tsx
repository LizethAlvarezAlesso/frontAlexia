import { useRef, useState } from 'react';
import BlockOutlined from '@mui/icons-material/BlockOutlined';
import ContentCopyOutlined from '@mui/icons-material/ContentCopyOutlined';
import DeleteOutlined from '@mui/icons-material/DeleteOutlined';
import EditOutlined from '@mui/icons-material/EditOutlined';
import KeyOutlined from '@mui/icons-material/KeyOutlined';
import LogoutOutlined from '@mui/icons-material/LogoutOutlined';
import PauseCircleOutlined from '@mui/icons-material/PauseCircleOutlined';
import PersonAddOutlined from '@mui/icons-material/PersonAddOutlined';
import PlayCircleOutlined from '@mui/icons-material/PlayCircleOutlined';
import Button from '@mui/material/Button';
import { CanAccess, useAuth, usePermissions } from '@features/auth';
import { ROLE_PERMISSIONS, useActiveRoles } from '@features/roles';
import { useDisclosure } from '@shared/hooks';
import { downloadBlob } from '@shared/lib';
import {
  ConfirmDialog,
  extractSearchFilter,
  DemoDataChip,
  ModulePageLayout,
  useNotify,
  type DataTableRowState,
  type RowAction,
  type TableFilter,
  type TableSort,
} from '@shared/ui';
import { TemporaryPasswordDialog } from '../components/TemporaryPasswordDialog';
import { UserFormDialog } from '../components/UserFormDialog';
import { UsersTable } from '../components/UsersTable';
import { STATUS_ACTIONS, USER_PERMISSIONS } from '../constants';
import {
  useCreateUser,
  useDeleteUser,
  useResetUserPassword,
  useRevokeUserSessions,
  useSetUserRoles,
  useSetUserStatus,
  useUpdateUser,
} from '../hooks/useUserMutations';
import { useUserRoleAccess, useUsers } from '../hooks/useUsers';
import type { NewUserFormValues } from '../schemas/user.schema';
import type { ManageableUserStatus, OrganizationUser, UserFields } from '../types';
import { buildUsersWorkbook, fetchAllUsers, USERS_EXPORT_LIMIT, usersExportFileName } from '../utils/usersExport';
import { userErrorMessage } from '../utils/userError.utils';

/** Acciones que piden confirmación antes de ejecutarse. */
type ConfirmableAction =
  | { kind: 'status'; user: OrganizationUser; status: Exclude<ManageableUserStatus, 'active'> }
  | { kind: 'revoke'; user: OrganizationUser }
  | { kind: 'delete'; user: OrganizationUser };

const FIELDS: (keyof UserFields)[] = ['firstName', 'lastName', 'email', 'username'];

/** Solo los campos que cambiaron. */
function toChanges(values: NewUserFormValues, user: OrganizationUser): Partial<UserFields> {
  return Object.fromEntries(FIELDS.filter((field) => values[field] !== user[field]).map((f) => [f, values[f]]));
}

function confirmCopy(action: ConfirmableAction) {
  const { name } = action.user;
  switch (action.kind) {
    case 'delete':
      return {
        title: 'Eliminar usuario',
        message: `${name} ya no podrá entrar y dejará de aparecer en la lista. Se cerrarán sus sesiones y se le quitarán sus roles. El registro se conserva para la auditoría.`,
        confirmLabel: 'Eliminar',
        destructive: true,
      };
    case 'revoke':
      return {
        title: 'Cerrar sesiones',
        message: `${name} tendrá que volver a iniciar sesión en todos sus dispositivos.`,
        confirmLabel: 'Cerrar sesiones',
        destructive: false,
      };
    case 'status':
      return {
        title: `${STATUS_ACTIONS[action.status].label} usuario`,
        message: `${name} no podrá entrar hasta que lo reactives. Se cerrarán sus sesiones abiertas.`,
        confirmLabel: STATUS_ACTIONS[action.status].label,
        destructive: true,
      };
  }
}

/** Administración de las personas con acceso a la plataforma. */
export default function UsersPage() {
  const notify = useNotify();
  const { can } = usePermissions();
  const { user: currentUser } = useAuth();
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [filters, setFilters] = useState<TableFilter[]>([]);
  const [sorting, setSorting] = useState<TableSort[]>([]);
  const formDialog = useDisclosure<OrganizationUser>();
  const [passwordFor, setPasswordFor] = useState<OrganizationUser>();
  const [pending, setPending] = useState<ConfirmableAction>();

  /**
   * El filtro de la columna «Usuario» es la búsqueda del backend (nombre o correo); el de
   * «Estado» viaja como filtro. Ninguna otra columna filtra: el contrato no lo admite.
   */
  const { search, filters: apiFilters } = extractSearchFilter(filters, 'name');

  const { data, isLoading, isFetching, error, refetch } = useUsers({
    page,
    pageSize,
    filters: apiFilters,
    sorting,
    search,
  });
  const canAssignRoles = can(USER_PERMISSIONS.assignRoles) && can(ROLE_PERMISSIONS.read);
  const isCreating = formDialog.isOpen && formDialog.data === undefined;
  const activeRoles = useActiveRoles(isCreating && canAssignRoles);
  // Al editar, los roles salen del acceso por persona (módulo de Permisos).
  const canEditRoles = canAssignRoles && can(USER_PERMISSIONS.readAccess);
  const editingUser = formDialog.isOpen ? formDialog.data : undefined;
  const roleAccess = useUserRoleAccess(editingUser?.id, editingUser !== undefined && canEditRoles);
  const setUserRoles = useSetUserRoles();
  const createUser = useCreateUser();
  const updateUser = useUpdateUser();
  const setStatus = useSetUserStatus();
  const resetPassword = useResetUserPassword();
  const revokeSessions = useRevokeUserSessions();
  const deleteUser = useDeleteUser();

  const fail = (cause: unknown) => notify(userErrorMessage(cause), 'error');

  const copyEmail = async ({ email }: OrganizationUser) => {
    try {
      await navigator.clipboard.writeText(email);
      notify('Correo copiado');
    } catch {
      notify('No se pudo copiar el correo', 'error');
    }
  };

  /** Conjunto completo a enviar, o `undefined` si los roles no se pueden editar o no cambiaron. */
  const rolesToSave = (selected: number[]): number[] | undefined => {
    const access = roleAccess.data;
    if (!access?.editable) return undefined;
    const same =
      selected.length === access.assignedIds.length && selected.every((id) => access.assignedIds.includes(id));
    return same ? undefined : [...selected, ...access.locked.map((role) => role.id)];
  };

  const handleSave = (values: NewUserFormValues) => {
    const editing = formDialog.data;
    const onSuccess = () => {
      notify(editing ? 'Usuario actualizado' : 'Usuario creado');
      formDialog.close();
    };
    if (!editing) {
      createUser.mutate(values, { onSuccess, onError: fail });
      return;
    }
    const changes = toChanges(values, editing);
    const roleIds = rolesToSave(values.roleIds);
    if (Object.keys(changes).length === 0 && roleIds === undefined) {
      formDialog.close();
      return;
    }
    void (async () => {
      try {
        if (Object.keys(changes).length > 0) await updateUser.mutateAsync({ id: editing.id, changes });
        if (roleIds !== undefined) await setUserRoles.mutateAsync({ id: editing.id, roleIds });
        onSuccess();
      } catch (cause) {
        fail(cause);
      }
    })();
  };

  const reactivate = (user: OrganizationUser) =>
    setStatus.mutate(
      { id: user.id, status: 'active' },
      { onSuccess: () => notify(STATUS_ACTIONS.active.done), onError: fail },
    );

  const runPending = () => {
    if (!pending) return;
    const done = (message: string) => () => {
      notify(message);
      setPending(undefined);
    };
    const { user } = pending;
    if (pending.kind === 'delete') {
      deleteUser.mutate(user.id, { onSuccess: done('Usuario eliminado'), onError: fail });
    } else if (pending.kind === 'revoke') {
      revokeSessions.mutate(user.id, { onSuccess: done('Sesiones cerradas'), onError: fail });
    } else {
      setStatus.mutate(
        { id: user.id, status: pending.status },
        { onSuccess: done(STATUS_ACTIONS[pending.status].done), onError: fail },
      );
    }
  };

  /**
   * Cada acción aparece solo con su permiso. Sobre la propia cuenta solo se edita: el backend
   * rechaza suspenderse, eliminarse o asignarse contraseña (eso se hace en «Cambiar contraseña»).
   */
  const rowActionsFor = (user: OrganizationUser): RowAction[] => {
    const isSelf = user.id === currentUser?.id;
    const actions: RowAction[] = [
      { label: 'Copiar correo', icon: <ContentCopyOutlined fontSize="small" />, onClick: () => void copyEmail(user) },
    ];
    if (can(USER_PERMISSIONS.update)) {
      actions.push({ label: 'Editar usuario', icon: <EditOutlined fontSize="small" />, onClick: () => formDialog.open(user) });
    }
    if (isSelf) return actions;
    if (can(USER_PERMISSIONS.update)) {
      actions.push({
        label: 'Asignar contraseña temporal',
        icon: <KeyOutlined fontSize="small" />,
        onClick: () => setPasswordFor(user),
      });
    }
    if (can(USER_PERMISSIONS.revokeSessions)) {
      actions.push({
        label: 'Cerrar sesiones',
        icon: <LogoutOutlined fontSize="small" />,
        onClick: () => setPending({ kind: 'revoke', user }),
      });
    }
    if (can(USER_PERMISSIONS.suspend)) {
      if (user.status === 'active') {
        actions.push(
          {
            label: 'Suspender usuario',
            icon: <PauseCircleOutlined fontSize="small" />,
            destructive: true,
            onClick: () => setPending({ kind: 'status', user, status: 'suspended' }),
          },
          {
            label: 'Desactivar usuario',
            icon: <BlockOutlined fontSize="small" />,
            destructive: true,
            onClick: () => setPending({ kind: 'status', user, status: 'inactive' }),
          },
        );
      } else {
        actions.push({
          label: 'Reactivar usuario',
          icon: <PlayCircleOutlined fontSize="small" />,
          onClick: () => reactivate(user),
        });
      }
    }
    if (can(USER_PERMISSIONS.delete)) {
      actions.push({
        label: 'Eliminar usuario',
        icon: <DeleteOutlined fontSize="small" />,
        destructive: true,
        onClick: () => setPending({ kind: 'delete', user }),
      });
    }
    return actions;
  };

  /**
   * Proceso en curso sobre una persona, derivado de las mutaciones de React Query: solo esa fila
   * muestra el progreso y bloquea su menú; el resto de la tabla sigue disponible.
   */
  const rowStateFor = (user: OrganizationUser): DataTableRowState | undefined => {
    if (setStatus.isPending && setStatus.variables.id === user.id) {
      return { pending: true, disabled: true, label: 'Actualizando estado' };
    }
    if (deleteUser.isPending && deleteUser.variables === user.id) {
      return { pending: true, disabled: true, label: 'Eliminando usuario', tone: 'error' };
    }
    if (revokeSessions.isPending && revokeSessions.variables === user.id) {
      return { pending: true, disabled: true, label: 'Cerrando sesiones' };
    }
    if (resetPassword.isPending && resetPassword.variables.id === user.id) {
      return { pending: true, disabled: true, label: 'Asignando contraseña temporal' };
    }
    return undefined;
  };

  /** Todas las páginas con los filtros y el orden actuales, en un .xlsx generado en el navegador. */
  const exporting = useRef(false);
  const exportExcel = async () => {
    if (exporting.current) return;
    exporting.current = true;
    notify('Preparando el archivo de Excel…', 'info');
    try {
      const { users, truncated } = await fetchAllUsers({ filters: apiFilters, sorting, search });
      downloadBlob(buildUsersWorkbook(users), usersExportFileName());
      notify(
        truncated
          ? `Se descargaron los primeros ${USERS_EXPORT_LIMIT.toLocaleString('es-MX')} usuarios. Filtra para exportar el resto.`
          : 'Archivo de Excel descargado',
        truncated ? 'warning' : 'success',
      );
    } catch (cause) {
      fail(cause);
    } finally {
      exporting.current = false;
    }
  };

  const confirm = pending ? confirmCopy(pending) : undefined;

  return (
    <ModulePageLayout
      title="Usuarios"
      description="Da de alta, edita, suspende o elimina a las personas con acceso a la plataforma."
      actions={<DemoDataChip />}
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
        onExportExcel={() => void exportExcel()}
        // Ocultar el botón no es seguridad: el backend vuelve a autorizar el alta.
        onAdd={can(USER_PERMISSIONS.create) ? () => formDialog.open() : undefined}
        onRetry={() => void refetch()}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        onFiltersChange={setFilters}
        onSortingChange={setSorting}
        getRowActions={rowActionsFor}
        getRowState={rowStateFor}
        emptyAction={
          <CanAccess permission={USER_PERMISSIONS.create}>
            <Button size="small" variant="text" startIcon={<PersonAddOutlined />} onClick={() => formDialog.open()}>
              Nuevo usuario
            </Button>
          </CanAccess>
        }
      />

      <UserFormDialog
        open={formDialog.isOpen}
        user={formDialog.data}
        saving={createUser.isPending || updateUser.isPending || setUserRoles.isPending}
        roles={
          editingUser
            ? canEditRoles
              ? {
                  options: (roleAccess.data?.options ?? []).map((role) => ({ value: role.id, label: role.name })),
                  loading: roleAccess.isLoading,
                  failed: roleAccess.isError,
                  initialIds: roleAccess.data?.assignedIds,
                  locked: roleAccess.data?.locked,
                  notEditable: roleAccess.data?.editable === false,
                }
              : undefined
            : canAssignRoles
            ? {
                options: (activeRoles.data ?? []).map((role) => ({
                  value: role.id,
                  label: role.name,
                  description: role.description,
                })),
                loading: activeRoles.isLoading,
                failed: activeRoles.isError,
              }
            : undefined
        }
        onClose={formDialog.close}
        onSubmit={handleSave}
      />

      <TemporaryPasswordDialog
        user={passwordFor}
        saving={resetPassword.isPending}
        onClose={() => setPasswordFor(undefined)}
        onSubmit={({ temporaryPassword }) => {
          if (!passwordFor) return;
          resetPassword.mutate(
            { id: passwordFor.id, temporaryPassword },
            {
              onSuccess: () => {
                notify('Contraseña temporal asignada');
                setPasswordFor(undefined);
              },
              onError: fail,
            },
          );
        }}
      />

      {confirm && (
        <ConfirmDialog
          open
          {...confirm}
          loading={deleteUser.isPending || revokeSessions.isPending || setStatus.isPending}
          onConfirm={runPending}
          onClose={() => setPending(undefined)}
        />
      )}
    </ModulePageLayout>
  );
}
