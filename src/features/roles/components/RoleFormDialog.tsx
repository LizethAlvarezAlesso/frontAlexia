import { useEffect, useRef } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useDisclosure } from '@shared/hooks';
import { ConfirmDialog, ErrorState, FormCheckbox, FormTextField, LoadingState } from '@shared/ui';
import { roleFormDefaults, roleSchema, type RoleFormValues } from '../schemas/role.schema';
import type { PermissionOption, Role, RoleDetail } from '../types';
import { toRoleCode } from '../utils/role.utils';
import { PermissionPicker } from './PermissionPicker';

const toFormValues = (role: RoleDetail): RoleFormValues => ({
  name: role.name,
  code: role.code,
  description: role.description ?? '',
  isActive: role.isActive,
  permissionIds: role.permissionIds,
});

interface RoleFormDialogProps {
  open: boolean;
  /** Fila elegida en la tabla: el formulario está en modo edición. */
  role?: Role;
  /** El rol con sus permisos; llega después de abrir. */
  detail?: RoleDetail;
  catalog: PermissionOption[];
  /** Cargando el rol o el catálogo. */
  loading?: boolean;
  loadError?: unknown;
  onRetry?: () => void;
  saving?: boolean;
  onClose: () => void;
  onSubmit: (values: RoleFormValues) => void;
}

export function RoleFormDialog({
  open,
  role,
  detail,
  catalog,
  loading = false,
  loadError,
  onRetry,
  saving = false,
  onClose,
  onSubmit,
}: RoleFormDialogProps) {
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    getFieldState,
    formState: { isDirty },
  } = useForm<RoleFormValues>({ resolver: zodResolver(roleSchema), defaultValues: roleFormDefaults });
  const discardDialog = useDisclosure();
  const name = useWatch({ control, name: 'name' });
  const isEditing = role !== undefined;
  const isSystem = role?.isSystem ?? false;
  /** Al crear, el código se sugiere a partir del nombre hasta que la persona lo edita. */
  const suggestCode = useRef(true);

  useEffect(() => {
    if (!open) return;
    suggestCode.current = !role;
    reset(detail ? toFormValues(detail) : roleFormDefaults);
  }, [open, role, detail, reset]);

  useEffect(() => {
    if (!suggestCode.current) return;
    if (getFieldState('code').isDirty) {
      suggestCode.current = false;
      return;
    }
    setValue('code', toRoleCode(name), { shouldValidate: getFieldState('code').isTouched });
  }, [name, setValue, getFieldState]);

  const requestClose = () => {
    if (saving) return;
    if (isDirty) discardDialog.open();
    else onClose();
  };

  const isReady = !loading && !loadError && (!isEditing || detail !== undefined);

  return (
    <>
      <Dialog open={open} onClose={requestClose} fullWidth maxWidth="md">
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <DialogTitle>{isEditing ? `Editar ${role.name}` : 'Nuevo rol'}</DialogTitle>
          <DialogContent>
            {loadError ? (
              <ErrorState error={loadError} onRetry={onRetry} />
            ) : !isReady ? (
              <LoadingState />
            ) : (
              <Stack sx={{ gap: 2, pt: 1 }}>
                {isSystem && (
                  <Alert severity="info">
                    Es un rol de la plataforma: puedes cambiar su nombre y descripción, pero no sus permisos
                    ni su estado. Así nadie pierde el acceso para administrar el sistema.
                  </Alert>
                )}
                <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 2 }}>
                  <FormTextField control={control} name="name" label="Nombre" autoFocus required fullWidth />
                  <FormTextField
                    control={control}
                    name="code"
                    label="Código"
                    required
                    fullWidth
                    disabled={isEditing}
                    helperText={isEditing ? 'El código no cambia después de crear el rol.' : 'Identificador estable del rol.'}
                    slotProps={{ htmlInput: { spellCheck: false, autoCapitalize: 'none' } }}
                  />
                </Stack>
                <FormTextField control={control} name="description" label="Descripción" multiline minRows={2} />
                <FormCheckbox control={control} name="isActive" label="Activo" disabled={isSystem} />
                <Divider />
                <Typography variant="subtitle2" component="h3">
                  Permisos
                </Typography>
                <Controller
                  name="permissionIds"
                  control={control}
                  render={({ field }) => (
                    <PermissionPicker
                      options={catalog}
                      value={field.value}
                      onChange={field.onChange}
                      readOnly={isSystem}
                    />
                  )}
                />
              </Stack>
            )}
          </DialogContent>
          <DialogActions>
            <Button variant="text" onClick={requestClose} disabled={saving}>
              Cancelar
            </Button>
            <Button type="submit" loading={saving} disabled={!isReady}>
              Guardar
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      <ConfirmDialog
        open={discardDialog.isOpen}
        title="Descartar cambios"
        message="Hay cambios sin guardar. Si sales ahora, se perderán."
        confirmLabel="Descartar"
        destructive
        onConfirm={() => {
          discardDialog.close();
          onClose();
        }}
        onClose={discardDialog.close}
      />
    </>
  );
}
