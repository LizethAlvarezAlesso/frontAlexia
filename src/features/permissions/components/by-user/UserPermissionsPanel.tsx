import { useMemo, useState } from 'react';
import PersonSearchOutlined from '@mui/icons-material/PersonSearchOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { usePermissions as useSessionPermissions } from '@features/auth';
import { ModuleIconGlyph, useNavigation } from '@features/modules';
import {
  EmptyState,
  ErrorState,
  ModuleSelectionWorkspace,
  SelectionSummary,
  useNotify,
  type ItemFilter,
  type SelectionController,
  type SelectionTerminology,
} from '@shared/ui';
import { PERMISSION_PERMISSIONS } from '../../constants';
import { useUserAccess, useUserAccessMutations } from '../../hooks/usePermissions';
import { endOfDayIso, type ExceptionFormValues } from '../../schemas/permission.schema';
import type { AccessPermission, ExceptionEffect, UserAccess, UserOption } from '../../types';
import { permissionErrorMessage } from '../../utils/permissionError.utils';
import { toUserModules } from '../../utils/userModules.utils';
import { ExceptionDialog } from '../ExceptionDialog';
import { AssignedRolesSummary } from './AssignedRolesSummary';
import { ManageUserRolesDrawer } from './ManageUserRolesDrawer';
import { UserContextCard } from './UserContextCard';
import { UserPermissionItem } from './UserPermissionItem';

const TERMINOLOGY: SelectionTerminology = {
  selected: 'Permitidos',
  unselected: 'Sin acceso',
  selectedAdjective: 'permitidos',
  itemPlural: 'permisos',
  searchPlaceholder: 'Buscar permiso',
};

const NO_CHANGES = () => false;

interface AccessViewProps {
  access: UserAccess;
  canAssignRoles: boolean;
  canAssignExceptions: boolean;
}

/** Roles, resumen y permisos de una persona ya cargada. Se monta de nuevo al cambiar de persona. */
function AccessView({ access, canAssignRoles, canAssignExceptions }: AccessViewProps) {
  const notify = useNotify();
  const mutations = useUserAccessMutations(access.user.id);
  const navigation = useNavigation();
  const [rolesOpen, setRolesOpen] = useState(false);
  const [exception, setException] = useState<{ permission: AccessPermission; effect: ExceptionEffect }>();
  const fail = (cause: unknown) => notify(permissionErrorMessage(cause), 'error');

  const icons = useMemo(() => new Map((navigation.data ?? []).map((entry) => [entry.code, entry.icon])), [navigation.data]);
  const modules = useMemo(
    () =>
      toUserModules(access.permissions, navigation.data ?? [], (code) => (
        <ModuleIconGlyph icon={icons.get(code) ?? null} fontSize="small" />
      )),
    [access.permissions, navigation.data, icons],
  );
  const byId = useMemo(() => new Map(access.permissions.map((permission) => [permission.id, permission])), [access.permissions]);
  const effective = useMemo(
    () => new Set(access.permissions.filter((permission) => permission.effective).map((permission) => permission.id)),
    [access.permissions],
  );
  const exceptions = access.permissions.filter((permission) => permission.exception !== null).length;

  const editRoles = access.editable && canAssignRoles;
  const editExceptions = access.editable && canAssignExceptions;
  const removingId = mutations.removeException.isPending ? mutations.removeException.variables : undefined;

  // Solo consulta: el estado efectivo lo decide el backend; aquí no hay casillas.
  const selection: SelectionController = {
    selected: effective,
    readOnly: true,
    canChange: NO_CHANGES,
    canAdd: NO_CHANGES,
    onToggle: () => undefined,
    onSetMany: () => undefined,
  };
  const filters: ItemFilter[] = [
    { value: 'allowed', label: 'Permitidos', matches: (item) => effective.has(item.id) },
    { value: 'none', label: 'Sin acceso', matches: (item) => !effective.has(item.id) },
    { value: 'exceptions', label: 'Excepciones', matches: (item) => byId.get(item.id)?.exception != null },
  ];

  const saveException = (values: ExceptionFormValues) => {
    if (!exception) return;
    mutations.setException.mutate(
      {
        permissionId: exception.permission.id,
        input: { effect: values.effect, reason: values.reason.trim(), validUntil: endOfDayIso(values.validUntil) },
      },
      {
        onSuccess: () => {
          notify('Excepción guardada');
          setException(undefined);
        },
        onError: fail,
      },
    );
  };

  return (
    <Stack sx={{ gap: 2 }}>
      {!access.editable && <Alert severity="info">Es tu propio acceso: otra persona administradora debe cambiarlo.</Alert>}

      <AssignedRolesSummary roles={access.roles} onManage={editRoles ? () => setRolesOpen(true) : undefined} />

      <Paper variant="outlined" sx={{ p: 2 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 2, alignItems: { sm: 'center' }, justifyContent: 'space-between' }}>
          <Box>
            <Typography variant="subtitle1" component="h2" sx={{ fontWeight: 600 }}>
              Permisos efectivos
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', maxWidth: 520 }}>
              Lo que la persona puede hacer hoy. Una excepción cambia un permiso solo para ella; una denegación siempre gana.
            </Typography>
          </Box>
          <SelectionSummary
            total={access.permissions.length}
            selected={effective.size}
            terminology={TERMINOLOGY}
            extra={[{ label: 'Excepciones', value: exceptions }]}
          />
        </Stack>
      </Paper>

      {modules.length === 0 ? (
        <EmptyState title="No hay permisos" description="El catálogo no tiene permisos activos." />
      ) : (
        <ModuleSelectionWorkspace
          modules={modules}
          selection={selection}
          terminology={TERMINOLOGY}
          filters={filters}
          renderItem={(item) => {
            const permission = byId.get(item.id);
            return permission ? (
              <UserPermissionItem
                permission={permission}
                canEdit={editExceptions}
                removing={removingId === permission.id}
                onEditException={(target, effect) => setException({ permission: target, effect })}
                onRemoveException={(target) =>
                  mutations.removeException.mutate(target.id, { onSuccess: () => notify('Excepción quitada'), onError: fail })
                }
              />
            ) : null;
          }}
        />
      )}

      <ManageUserRolesDrawer
        open={rolesOpen}
        personName={access.user.displayName}
        roles={access.roles}
        saving={mutations.setRoles.isPending}
        onClose={() => setRolesOpen(false)}
        onSave={(roleIds) =>
          mutations.setRoles.mutate(roleIds, {
            // La respuesta trae el acceso recalculado por el backend.
            onSuccess: () => {
              notify('Roles actualizados');
              setRolesOpen(false);
            },
            onError: fail,
          })
        }
      />

      <ExceptionDialog
        open={exception !== undefined}
        permission={exception?.permission}
        effect={exception?.effect ?? 'ALLOW'}
        personName={access.user.displayName}
        saving={mutations.setException.isPending}
        onClose={() => setException(undefined)}
        onSubmit={saveException}
      />
    </Stack>
  );
}

/**
 * Permisos por usuario: la persona, sus roles asignados, el resumen de su acceso efectivo y sus
 * permisos por módulo con sus excepciones.
 */
export function UserPermissionsPanel() {
  const { can } = useSessionPermissions();
  const [person, setPerson] = useState<UserOption | null>(null);
  const access = useUserAccess(person?.id ?? null);
  // Nunca se muestra el acceso de otra persona mientras llega el de la elegida.
  const data = access.data && person && access.data.user.id === person.id ? access.data : undefined;

  return (
    <Stack sx={{ gap: 2 }}>
      <UserContextCard value={person} onChange={setPerson} user={data?.user} />
      {!person ? (
        <EmptyState
          icon={<PersonSearchOutlined />}
          title="Elige a una persona"
          description="Busca por nombre o correo para ver sus roles, sus permisos efectivos y sus excepciones."
        />
      ) : access.error ? (
        <ErrorState error={access.error} onRetry={() => void access.refetch()} />
      ) : !data ? (
        <Skeleton variant="rounded" height={360} />
      ) : (
        <AccessView
          key={data.user.id}
          access={data}
          canAssignRoles={can(PERMISSION_PERMISSIONS.assignRoles)}
          canAssignExceptions={can(PERMISSION_PERMISSIONS.assign)}
        />
      )}
    </Stack>
  );
}
