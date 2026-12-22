import { useEffect, useRef } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Stack from '@mui/material/Stack';
import { useForm, useWatch } from 'react-hook-form';
import { useDisclosure } from '@shared/hooks';
import { ConfirmDialog, FormTextField } from '@shared/ui';
import { GROUP_CODE_MAX_LENGTH, GROUP_DESCRIPTION_MAX_LENGTH, GROUP_NAME_MAX_LENGTH } from '../constants';
import { groupFormDefaults, groupSchema, type GroupFormValues } from '../schemas/securityGroup.schema';
import type { SecurityGroup } from '../types';
import { toCode } from '../utils/code.utils';
import { securityGroupErrorMessage } from '../utils/securityGroupError.utils';

const toFormValues = (group: SecurityGroup): GroupFormValues => ({
  name: group.name,
  code: group.code,
  description: group.description ?? '',
  isActive: group.isActive,
});

interface GroupFormDialogProps {
  open: boolean;
  /** Grupo a editar; sin él, se crea uno nuevo. */
  group?: SecurityGroup;
  saving?: boolean;
  /** Error del último intento; el diálogo sigue abierto para corregir. */
  error?: unknown;
  onClose: () => void;
  onSubmit: (values: GroupFormValues) => void;
}

/** Alta y edición de un grupo. Solo se cierra cuando la página confirma que se guardó. */
export function GroupFormDialog({ open, group, saving = false, error, onClose, onSubmit }: GroupFormDialogProps) {
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    getFieldState,
    formState: { isDirty },
  } = useForm<GroupFormValues>({ resolver: zodResolver(groupSchema), defaultValues: groupFormDefaults });
  const discardDialog = useDisclosure();
  const name = useWatch({ control, name: 'name' });
  const isEditing = group !== undefined;
  /** Al crear, el código se sugiere a partir del nombre hasta que la persona lo edita. */
  const suggestCode = useRef(true);

  useEffect(() => {
    if (!open) return;
    suggestCode.current = !group;
    reset(group ? toFormValues(group) : groupFormDefaults);
  }, [open, group, reset]);

  useEffect(() => {
    if (!suggestCode.current) return;
    if (getFieldState('code').isDirty) {
      suggestCode.current = false;
      return;
    }
    setValue('code', toCode(name, GROUP_CODE_MAX_LENGTH), { shouldValidate: getFieldState('code').isTouched });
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
          <DialogTitle>{isEditing ? `Editar ${group.name}` : 'Nuevo grupo de seguridad'}</DialogTitle>
          <DialogContent>
            <Stack sx={{ gap: 2, pt: 1 }}>
              {error !== undefined && error !== null && (
                <Alert severity="error">{securityGroupErrorMessage(error)}</Alert>
              )}
              <FormTextField
                control={control}
                name="name"
                label="Nombre"
                autoFocus
                required
                fullWidth
                slotProps={{ htmlInput: { maxLength: GROUP_NAME_MAX_LENGTH } }}
              />
              <FormTextField
                control={control}
                name="code"
                label="Código"
                required
                fullWidth
                disabled={isEditing}
                helperText={
                  isEditing
                    ? 'El código no cambia después de crear el grupo.'
                    : 'Identificador estable: minúsculas, números y guiones bajos. No se podrá cambiar.'
                }
                slotProps={{ htmlInput: { spellCheck: false, autoCapitalize: 'none', maxLength: GROUP_CODE_MAX_LENGTH } }}
              />
              <FormTextField
                control={control}
                name="description"
                label="Descripción"
                multiline
                minRows={2}
                slotProps={{ htmlInput: { maxLength: GROUP_DESCRIPTION_MAX_LENGTH } }}
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button variant="text" onClick={requestClose} disabled={saving}>
              Cancelar
            </Button>
            <Button type="submit" loading={saving} disabled={isEditing && !isDirty}>
              {isEditing ? 'Guardar cambios' : 'Crear grupo'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
      <ConfirmDialog
        open={discardDialog.isOpen}
        title="¿Descartar los cambios?"
        message="Los datos que escribiste no se guardarán."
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
