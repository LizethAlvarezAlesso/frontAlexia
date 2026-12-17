import { useState } from 'react';
import EditOutlined from '@mui/icons-material/EditOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormGroup from '@mui/material/FormGroup';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { CheckboxTree, ErrorState, LoadingState, useNotify } from '@shared/ui';
import { useSetCatalog } from '../hooks/useSecurityGroupMutations';
import { useCatalogOptions, useGroupCatalog } from '../hooks/useSecurityGroups';
import type { SecurityGroup } from '../types';
import { buildPermissionTree } from '../utils/permissionTree.utils';
import { securityGroupErrorMessage } from '../utils/securityGroupError.utils';

interface Draft {
  roleIds: number[];
  permissionIds: number[];
}

const toggle = (ids: number[], id: number) => (ids.includes(id) ? ids.filter((value) => value !== id) : [...ids, id]);

/**
 * Catálogo autorizado: los roles globales y permisos que pueden delegarse en el grupo. Solo TI
 * (`canManage`) lo cambia. Lo que sale del catálogo sale también de roles personalizados,
 * asignaciones y excepciones del grupo (lo hace el backend).
 */
export function GroupCatalogPanel({ group }: { group: SecurityGroup }) {
  const notify = useNotify();
  const canManage = group.capabilities.canManage;
  const [draft, setDraft] = useState<Draft>();
  const catalog = useGroupCatalog(group.id);
  const options = useCatalogOptions(canManage && draft !== undefined);
  const setCatalog = useSetCatalog(group.id);

  if (catalog.isLoading) return <LoadingState />;
  if (catalog.error || !catalog.data) return <ErrorState error={catalog.error} onRetry={() => void catalog.refetch()} />;

  const current = catalog.data;
  const globalRoles = current.roles.filter((role) => !role.isCustom);

  if (draft === undefined) {
    return (
      <Stack sx={{ gap: 3 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 2, justifyContent: 'space-between' }}>
          <Typography variant="body2" sx={{ color: 'text.secondary', maxWidth: 640 }}>
            Es lo único que los administradores del grupo pueden asignar a sus integrantes. Los permisos de
            administración de la plataforma nunca se delegan.
          </Typography>
          {canManage && (
            <Button
              startIcon={<EditOutlined />}
              onClick={() =>
                setDraft({ roleIds: globalRoles.map((role) => role.id), permissionIds: current.permissions.map((p) => p.id) })
              }
            >
              Editar catálogo
            </Button>
          )}
        </Stack>
        <Box>
          <Typography variant="subtitle2" component="h3" sx={{ mb: 1 }}>
            Roles autorizados
          </Typography>
          {current.roles.length === 0 ? (
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Ningún rol autorizado.
            </Typography>
          ) : (
            <Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap' }}>
              {current.roles.map((role) => (
                <Chip
                  key={role.id}
                  label={role.isCustom ? `${role.name} (personalizado)` : role.name}
                  variant={role.isActive ? 'filled' : 'outlined'}
                />
              ))}
            </Stack>
          )}
        </Box>
        <Box>
          <Typography variant="subtitle2" component="h3" sx={{ mb: 1 }}>
            Permisos autorizados
          </Typography>
          <CheckboxTree
            nodes={buildPermissionTree(current.permissions)}
            selectable={false}
            ariaLabel={`Permisos autorizados de ${group.name}`}
            emptyMessage="Ningún permiso autorizado."
            defaultExpanded="all"
          />
        </Box>
      </Stack>
    );
  }

  const save = () =>
    setCatalog.mutate(draft, {
      onSuccess: () => {
        notify('Catálogo actualizado');
        setCatalog.reset();
        setDraft(undefined);
      },
    });

  return (
    <Stack sx={{ gap: 3 }}>
      <Alert severity="warning">
        Si quitas un rol o un permiso, también sale de los roles personalizados del grupo y de lo que tengan
        asignado sus integrantes.
      </Alert>
      {setCatalog.error && <Alert severity="error">{securityGroupErrorMessage(setCatalog.error)}</Alert>}
      {options.isLoading ? (
        <LoadingState />
      ) : options.error || !options.data ? (
        <ErrorState error={options.error} onRetry={() => void options.refetch()} />
      ) : (
        <>
          <Box component="fieldset" sx={{ border: 0, p: 0, m: 0 }}>
            <Typography component="legend" variant="subtitle2" sx={{ mb: 1 }}>
              Roles autorizados
            </Typography>
            <FormGroup>
              {options.data.roles.map((role) => (
                <FormControlLabel
                  key={role.id}
                  control={
                    <Checkbox
                      checked={draft.roleIds.includes(role.id)}
                      onChange={() => setDraft({ ...draft, roleIds: toggle(draft.roleIds, role.id) })}
                    />
                  }
                  label={role.isActive ? role.name : `${role.name} (inactivo)`}
                />
              ))}
            </FormGroup>
          </Box>
          <Box>
            <Typography variant="subtitle2" component="h3" sx={{ mb: 1 }}>
              Permisos autorizados
            </Typography>
            <CheckboxTree
              nodes={buildPermissionTree(options.data.permissions)}
              value={draft.permissionIds}
              onChange={(permissionIds) => setDraft({ ...draft, permissionIds })}
              ariaLabel={`Permisos que se pueden delegar en ${group.name}`}
              searchPlaceholder="Buscar permiso"
              countLabel={(selected, total) => `${selected} de ${total} permisos`}
            />
          </Box>
        </>
      )}
      <Stack direction="row" sx={{ gap: 1, justifyContent: 'flex-end' }}>
        <Button
          variant="text"
          disabled={setCatalog.isPending}
          onClick={() => {
            setCatalog.reset();
            setDraft(undefined);
          }}
        >
          Cancelar
        </Button>
        <Button onClick={save} loading={setCatalog.isPending} disabled={!options.data}>
          Guardar catálogo
        </Button>
      </Stack>
    </Stack>
  );
}
