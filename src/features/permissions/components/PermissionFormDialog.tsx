import { useEffect, useMemo, useRef } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Stack from '@mui/material/Stack';
import { useForm, useWatch } from 'react-hook-form';
import { useDisclosure } from '@shared/hooks';
import { ConfirmDialog, FormCheckbox, FormSelect, FormTextField } from '@shared/ui';
import { permissionFormDefaults, permissionSchema, type PermissionFormValues } from '../schemas/permission.schema';
import type { PermissionItem } from '../types';
import { toAction } from '../utils/permission.utils';

interface PermissionFormDialogProps {
  open: boolean;
  /** Permiso elegido en la tabla: modo edición. */
  permission?: PermissionItem;
  /** Del catálogo salen los módulos con pantalla: todos tienen su permiso `access`. */
  catalog: readonly PermissionItem[];
  saving?: boolean;
  onClose: () => void;
  onSubmit: (values: PermissionFormValues) => void;
}

const toFormValues = (permission: PermissionItem): PermissionFormValues => ({
  moduleId: String(permission.moduleId),
  name: permission.name,
  action: permission.action,
  description: permission.description ?? '',
  isActive: permission.isActive,
});

export function PermissionFormDialog({ open, permission, catalog, saving = false, onClose, onSubmit }: PermissionFormDialogProps) {
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    getFieldState,
    formState: { isDirty },
  } = useForm<PermissionFormValues>({ resolver: zodResolver(permissionSchema), defaultValues: permissionFormDefaults });
  const discardDialog = useDisclosure();
  const isEditing = permission !== undefined;
  const name = useWatch({ control, name: 'name' });
  const moduleId = useWatch({ control, name: 'moduleId' });
  const suggestAction = useRef(true);

  const moduleOptions = useMemo(
    () =>
      catalog
        .filter((p) => p.action === 'access')
        .map((p) => ({ value: String(p.moduleId), label: `${p.moduleName} (${p.moduleCode})` }))
        .sort((a, b) => a.label.localeCompare(b.label, 'es')),
    [catalog],
  );
  const moduleCode = catalog.find((p) => String(p.moduleId) === moduleId)?.moduleCode;

  useEffect(() => {
    if (!open) return;
    suggestAction.current = !permission;
    reset(permission ? toFormValues(permission) : permissionFormDefaults);
  }, [open, permission, reset]);

  useEffect(() => {
    if (!suggestAction.current) return;
    if (getFieldState('action').isDirty) {
      suggestAction.current = false;
      return;
    }
    setValue('action', toAction(name), { shouldValidate: getFieldState('action').isTouched });
  }, [name, setValue, getFieldState]);

  const requestClose = () => {
    if (saving) return;
    if (isDirty) discardDialog.open();
    else onClose();
  };

  return (
    <>
      <Dialog open={open} onClose={requestClose} fullWidth maxWidth="sm">
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <DialogTitle>{isEditing ? `Editar ${permission.moduleName} › ${permission.name}` : 'Nuevo permiso'}</DialogTitle>
          <DialogContent>
            <Stack sx={{ gap: 2, pt: 1 }}>
              <FormSelect
                control={control}
                name="moduleId"
                label="Módulo"
                options={moduleOptions}
                required
                disabled={isEditing}
                helperText={isEditing ? 'El módulo no cambia.' : 'Solo módulos con pantalla.'}
              />
              <FormTextField control={control} name="name" label="Nombre" required autoFocus helperText="Por ejemplo: Nuevo usuario" />
              <FormTextField
                control={control}
                name="action"
                label="Acción"
                required
                disabled={isEditing}
                helperText={
                  isEditing
                    ? `Código: ${permission.code}`
                    : `Código: ${moduleCode ?? '<módulo>'}.${toAction(name) || '<acción>'}`
                }
                slotProps={{ htmlInput: { spellCheck: false, autoCapitalize: 'none' } }}
              />
              <FormTextField control={control} name="description" label="Descripción" multiline minRows={2} />
              {isEditing && (
                <FormCheckbox
                  control={control}
                  name="isActive"
                  label="Activo"
                  disabled={permission.isSystem}
                />
              )}
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button variant="text" onClick={requestClose} disabled={saving}>
              Cancelar
            </Button>
            <Button type="submit" loading={saving}>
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
