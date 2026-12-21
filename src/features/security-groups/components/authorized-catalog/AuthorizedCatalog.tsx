import { useMemo, useState } from 'react';
import BadgeOutlined from '@mui/icons-material/BadgeOutlined';
import EditOutlined from '@mui/icons-material/EditOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import { ModuleIconGlyph, useNavigation } from '@features/modules';
import { useIdSetDraft, useUnsavedChangesGuard } from '@shared/hooks';
import {
  ChangeReviewDialog,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  ModuleItemsPanel,
  ModuleSelectionWorkspace,
  PendingChangesBar,
  SelectionSummary,
  useNotify,
  type ChangeReviewEntry,
  type SelectionController,
  type SelectionTerminology,
} from '@shared/ui';
import { useSetCatalog } from '../../hooks/useSecurityGroupMutations';
import { useCatalogOptions, useGroupCatalog } from '../../hooks/useSecurityGroups';
import type { SecurityGroup } from '../../types';
import { toSelectionModules } from '../../utils/catalogModules.utils';
import { securityGroupErrorMessage } from '../../utils/securityGroupError.utils';
import { SectionHeader } from '../SectionHeader';

type CatalogTab = 'roles' | 'permissions';

const PERMISSION_TERMS: SelectionTerminology = {
  selected: 'Autorizados',
  unselected: 'Sin autorizar',
  selectedAdjective: 'autorizados',
  itemPlural: 'permisos',
  searchPlaceholder: 'Buscar permiso',
};
const ROLE_TERMS: SelectionTerminology = {
  selected: 'Autorizados',
  unselected: 'Sin autorizar',
  selectedAdjective: 'autorizados',
  itemPlural: 'roles',
  searchPlaceholder: 'Buscar rol',
};

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/**
 * Catálogo autorizado del grupo: los roles globales y permisos que pueden delegarse en él. Solo TI
 * (`canManage`) lo cambia; el resto lo consulta. Usa la misma interfaz que Permisos por rol, con sus
 * propias reglas: lo elegible viene del backend (`catalog-options`: sin roles de plataforma ni
 * permisos `admin.*`) y lo que se retira sale también de roles personalizados, asignaciones y
 * excepciones del grupo (lo hace el backend).
 */
export function AuthorizedCatalog({ group }: { group: SecurityGroup }) {
  const notify = useNotify();
  const canManage = group.capabilities.canManage;
  const [tab, setTab] = useState<CatalogTab>('permissions');
  const [editing, setEditing] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const [leaving, setLeaving] = useState(false);

  const catalog = useGroupCatalog(group.id);
  // TI ve también lo que podría autorizar; los demás, solo lo autorizado.
  const options = useCatalogOptions(canManage);
  const setCatalog = useSetCatalog(group.id);
  const navigation = useNavigation();
  const icons = useMemo(
    () => new Map((navigation.data ?? []).map((entry) => [entry.code, entry.icon])),
    [navigation.data],
  );

  const current = catalog.data;
  const customRoles = useMemo(() => (current?.roles ?? []).filter((role) => role.isCustom), [current]);
  const customIds = useMemo(() => new Set(customRoles.map((role) => role.id)), [customRoles]);
  const serverRoles = useMemo(() => (current ? new Set(current.roles.map((role) => role.id)) : undefined), [current]);
  const serverPermissions = useMemo(
    () => (current ? new Set(current.permissions.map((permission) => permission.id)) : undefined),
    [current],
  );
  const draftKey = editing ? group.id : null;
  const roleDraft = useIdSetDraft(draftKey, serverRoles);
  const permissionDraft = useIdSetDraft(draftKey, serverPermissions);
  const dirty = roleDraft.dirty || permissionDraft.dirty;
  const guard = useUnsavedChangesGuard(dirty);

  const eligiblePermissions = useMemo(
    () => (canManage ? options.data?.permissions : undefined) ?? current?.permissions ?? [],
    [canManage, options.data, current],
  );
  const eligibleRoles = useMemo(() => {
    const globals = canManage && options.data ? options.data.roles : (current?.roles ?? []).filter((role) => !role.isCustom);
    return [...globals.map((role) => ({ ...role, isCustom: false })), ...customRoles];
  }, [canManage, options.data, current, customRoles]);

  const modules = useMemo(
    () => toSelectionModules(eligiblePermissions, (code) => <ModuleIconGlyph icon={icons.get(code) ?? null} fontSize="small" />),
    [eligiblePermissions, icons],
  );
  const roleModule = useMemo(
    () => ({
      key: 'roles',
      name: 'Roles',
      code: 'roles',
      items: eligibleRoles.map((role) => ({
        id: role.id,
        name: role.name,
        code: role.code,
        description: role.isCustom ? 'Rol personalizado del grupo' : role.isActive ? null : 'Inactivo',
        icon: <BadgeOutlined fontSize="small" />,
      })),
    }),
    [eligibleRoles],
  );

  const loading = catalog.isLoading || (canManage && options.isLoading);
  const error = catalog.error ?? (canManage ? options.error : null);
  const readOnly = !editing;
  const authorizedPermissions = eligiblePermissions.filter((permission) => permissionDraft.selected.has(permission.id)).length;
  const authorizedRoles = eligibleRoles.filter((role) => roleDraft.selected.has(role.id)).length;

  const permissionSelection: SelectionController = {
    selected: permissionDraft.selected,
    readOnly,
    canChange: () => true,
    canAdd: () => true,
    onToggle: permissionDraft.toggle,
    onSetMany: permissionDraft.setMany,
  };
  const roleSelection: SelectionController = {
    selected: roleDraft.selected,
    readOnly,
    // Los roles personalizados son del grupo: se administran aparte, no desde el catálogo.
    canChange: (id) => !customIds.has(id),
    canAdd: (id) => !customIds.has(id),
    lockReason: () => 'Rol personalizado del grupo: se administra aparte.',
    onToggle: roleDraft.toggle,
    onSetMany: roleDraft.setMany,
  };

  const finishEditing = () => {
    roleDraft.discard();
    permissionDraft.discard();
    setCatalog.reset();
    setReviewing(false);
    setEditing(false);
  };

  const save = () =>
    setCatalog.mutate(
      {
        roleIds: [...roleDraft.selected].filter((id) => !customIds.has(id)),
        permissionIds: [...permissionDraft.selected],
      },
      {
        onSuccess: () => {
          // El catálogo ya se volvió a pedir: el borrador cede su lugar a lo confirmado.
          finishEditing();
          notify('Catálogo actualizado');
        },
      },
    );

  const permissionName = new Map(eligiblePermissions.map((p) => [p.id, { label: `${p.moduleName} › ${p.name}`, code: p.code }]));
  const roleName = new Map(eligibleRoles.map((role) => [role.id, { label: role.name, code: role.code }]));
  const entries = (ids: readonly number[], names: Map<number, { label: string; code: string }>): ChangeReviewEntry[] =>
    ids.flatMap((id) => {
      const name = names.get(id);
      return name ? [{ id, ...name }] : [];
    });
  const added = [...entries(roleDraft.diff.added, roleName), ...entries(permissionDraft.diff.added, permissionName)];
  const removed = [...entries(roleDraft.diff.removed, roleName), ...entries(permissionDraft.diff.removed, permissionName)];

  if (loading) return <Skeleton variant="rounded" height={420} />;
  if (error || !current) {
    return (
      <ErrorState
        error={error}
        onRetry={() => {
          void catalog.refetch();
          if (canManage) void options.refetch();
        }}
      />
    );
  }

  return (
    <Stack sx={{ gap: 2 }}>
      <SectionHeader
        title="Catálogo autorizado"
        description="Roles y permisos que los administradores del grupo pueden asignar a sus integrantes."
        action={
          editing ? (
            <Chip color="primary" variant="outlined" icon={<EditOutlined />} label="Modo edición" />
          ) : (
            canManage && (
              <Button startIcon={<EditOutlined />} onClick={() => setEditing(true)}>
                Editar catálogo
              </Button>
            )
          )
        }
      />

      {editing ? (
        <Alert severity="warning">
          Si quitas un rol o un permiso, también sale de los roles personalizados del grupo y de lo que tengan asignado sus
          integrantes.
        </Alert>
      ) : (
        <Alert severity="info" variant="outlined">
          Es lo único que los administradores del grupo pueden asignar a sus integrantes. Los permisos de administración de
          la plataforma nunca se delegan.
        </Alert>
      )}

      {(roleDraft.conflict || permissionDraft.conflict) && (
        <Alert
          severity="warning"
          action={
            <Button color="inherit" size="small" onClick={finishEditing}>
              Ver lo actual
            </Button>
          }
        >
          Alguien más cambió el catálogo mientras lo editabas. Revisa antes de guardar: tu versión reemplaza la actual.
        </Alert>
      )}

      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs value={tab} onChange={(_, value: CatalogTab) => setTab(value)} aria-label="Secciones del catálogo">
          <Tab
            value="roles"
            label={`Roles autorizados (${authorizedRoles})`}
            id="catalog-tab-roles"
            aria-controls="catalog-panel-roles"
          />
          <Tab
            value="permissions"
            label={`Permisos autorizados (${authorizedPermissions})`}
            id="catalog-tab-permissions"
            aria-controls="catalog-panel-permissions"
          />
        </Tabs>
      </Box>

      <Box role="tabpanel" id={`catalog-panel-${tab}`} aria-labelledby={`catalog-tab-${tab}`}>
        {tab === 'permissions' &&
          (eligiblePermissions.length === 0 ? (
            <EmptyState
              title={canManage ? 'No hay permisos que se puedan delegar' : 'Sin permisos autorizados'}
              description={
                canManage
                  ? 'No hay permisos activos fuera de la administración de la plataforma.'
                  : 'TI aún no autoriza permisos en este grupo.'
              }
            />
          ) : (
            <Stack sx={{ gap: 2 }}>
              <Paper variant="outlined" sx={{ p: 2 }}>
                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  sx={{ gap: 2, alignItems: { sm: 'center' }, justifyContent: 'space-between' }}
                >
                  <Box>
                    <Typography variant="subtitle1" component="h3" sx={{ fontWeight: 600 }}>
                      Permisos autorizados
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      {canManage ? 'Permisos que se pueden delegar en el grupo.' : 'Permisos que se pueden asignar en el grupo.'}
                    </Typography>
                  </Box>
                  <SelectionSummary total={eligiblePermissions.length} selected={authorizedPermissions} terminology={PERMISSION_TERMS} />
                </Stack>
              </Paper>
              <ModuleSelectionWorkspace modules={modules} selection={permissionSelection} terminology={PERMISSION_TERMS} />
            </Stack>
          ))}

        {tab === 'roles' &&
          (eligibleRoles.length === 0 ? (
            <EmptyState
              title={canManage ? 'No hay roles que se puedan delegar' : 'Sin roles autorizados'}
              description={
                canManage ? 'Solo se delegan roles globales que no son de la plataforma.' : 'TI aún no autoriza roles en este grupo.'
              }
            />
          ) : (
            <Paper variant="outlined" sx={{ p: 2 }}>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                sx={{ gap: 2, mb: 2, alignItems: { sm: 'center' }, justifyContent: 'space-between' }}
              >
                <Typography variant="body2" sx={{ color: 'text.secondary', maxWidth: 520 }}>
                  Roles globales que los administradores del grupo pueden dar a sus integrantes. Los roles de la plataforma
                  nunca se delegan.
                </Typography>
                <SelectionSummary total={eligibleRoles.length} selected={authorizedRoles} terminology={ROLE_TERMS} />
              </Stack>
              <ModuleItemsPanel module={roleModule} selection={roleSelection} terminology={ROLE_TERMS} showHeader={false} />
            </Paper>
          ))}
      </Box>

      {editing && (
        <PendingChangesBar
          changes={roleDraft.diff.total + permissionDraft.diff.total}
          saving={setCatalog.isPending}
          onDiscard={() => (dirty ? setLeaving(true) : finishEditing())}
          onSave={() => setReviewing(true)}
          discardLabel="Cancelar"
          saveLabel="Guardar catálogo"
          discardWhenIdle
        />
      )}

      <ChangeReviewDialog
        open={reviewing}
        title="Confirmar cambios del catálogo"
        summary={
          <>
            <Typography variant="body2">
              Grupo: <strong>{group.name}</strong>
            </Typography>
            {added.length > 0 && <Typography variant="body2">Se autorizan {plural(added.length, 'elemento', 'elementos')}.</Typography>}
            {removed.length > 0 && <Typography variant="body2">Se retiran {plural(removed.length, 'elemento', 'elementos')}.</Typography>}
          </>
        }
        added={added}
        removed={removed}
        addedTitle="Se autorizan"
        removedTitle="Se retiran"
        notice={
          removed.length > 0
            ? 'Lo que retires también sale de los roles personalizados del grupo y de lo que tengan asignado sus integrantes.'
            : 'Los administradores del grupo podrán asignar lo nuevo a sus integrantes.'
        }
        noticeSeverity={removed.length > 0 ? 'warning' : 'info'}
        confirmLabel="Guardar catálogo"
        saving={setCatalog.isPending}
        error={setCatalog.error ? securityGroupErrorMessage(setCatalog.error) : undefined}
        onClose={() => {
          setCatalog.reset();
          setReviewing(false);
        }}
        onConfirm={save}
      />

      <ConfirmDialog
        open={leaving}
        title="Descartar cambios"
        message="Tienes cambios sin guardar en el catálogo. Si cancelas, se descartan."
        confirmLabel="Descartar cambios"
        destructive
        onConfirm={() => {
          setLeaving(false);
          finishEditing();
        }}
        onClose={() => setLeaving(false)}
      />

      <ConfirmDialog
        open={guard.blocked}
        title="Cambios sin guardar"
        message="Tienes cambios sin guardar en el catálogo. Si sales, se descartan."
        confirmLabel="Salir sin guardar"
        destructive
        onConfirm={guard.proceed}
        onClose={guard.stay}
      />
    </Stack>
  );
}
