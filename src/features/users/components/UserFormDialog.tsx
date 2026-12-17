import { useEffect, useRef } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Stack from '@mui/material/Stack';
import { useForm } from 'react-hook-form';
import { useDisclosure } from '@shared/hooks';
import { ConfirmDialog, FormMultiSelect, FormPasswordField, FormTextField, type MultiSelectOption } from '@shared/ui';
import { editUserSchema, newUserSchema, type NewUserFormValues } from '../schemas/user.schema';
import type { AssignableRole, OrganizationUser } from '../types';

const EMPTY: NewUserFormValues = {
  firstName: '',
  lastName: '',
  email: '',
  username: '',
  temporaryPassword: '',
  roleIds: [],
};

const toFormValues = (user: OrganizationUser): NewUserFormValues => ({
  firstName: user.firstName,
  lastName: user.lastName,
  email: user.email,
  username: user.username,
  temporaryPassword: '',
  roleIds: [],
});

/** Campo «Roles». Sin este objeto (no hay permiso para asignar) el campo no se muestra. */
export interface UserRoleField {
  options: MultiSelectOption[];
  loading: boolean;
  /** No se pudieron cargar: el usuario puede guardarse sin tocar sus roles. */
  failed: boolean;
  /** Edición: roles que tiene hoy (llegan después de abrir). */
  initialIds?: number[];
  /** Edición: roles que tiene y quien edita no puede quitar; se conservan al guardar. */
  locked?: AssignableRole[];
  /** Edición: el backend no deja cambiar sus roles (propia cuenta o administrador global). */
  notEditable?: boolean;
}

interface UserFormDialogProps {
  open: boolean;
  /** Fila elegida en la tabla: el formulario está en modo edición (sin contraseña). */
  user?: OrganizationUser;
  saving?: boolean;
  roles?: UserRoleField;
  onClose: () => void;
  onSubmit: (values: NewUserFormValues) => void;
}

export function UserFormDialog({ open, user, saving = false, roles, onClose, onSubmit }: UserFormDialogProps) {
  const isEditing = user !== undefined;
  const {
    control,
    handleSubmit,
    reset,
    resetField,
    formState: { isDirty },
  } = useForm<NewUserFormValues>({
    // Al editar no hay contraseña: se valida solo la identidad.
    resolver: zodResolver(isEditing ? editUserSchema : newUserSchema),
    defaultValues: EMPTY,
  });
  const discardDialog = useDisclosure();

  // Los roles actuales llegan después de abrir: se fijan sin tocar lo que ya se escribió.
  const initialRoleKey = roles?.initialIds?.join(',');
  const initialRoleKeyRef = useRef(initialRoleKey);
  useEffect(() => {
    initialRoleKeyRef.current = initialRoleKey;
  }, [initialRoleKey]);
  const toRoleIds = (key: string | undefined) => (key ? key.split(',').map(Number) : []);

  useEffect(() => {
    // La fila puede llegar de nuevo (la lista se refresca): se conservan los roles ya cargados.
    if (open) reset(user ? { ...toFormValues(user), roleIds: toRoleIds(initialRoleKeyRef.current) } : EMPTY);
  }, [open, user, reset]);

  useEffect(() => {
    if (!open || initialRoleKey === undefined) return;
    resetField('roleIds', { defaultValue: toRoleIds(initialRoleKey) });
  }, [open, initialRoleKey, resetField]);

  const lockedNames = roles?.locked?.map((role) => role.name).join(', ');

  const requestClose = () => {
    if (saving) return;
    if (isDirty) discardDialog.open();
    else onClose();
  };

  return (
    <>
      <Dialog open={open} onClose={requestClose} fullWidth maxWidth="sm">
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <DialogTitle>{isEditing ? `Editar ${user.name}` : 'Nuevo usuario'}</DialogTitle>
          <DialogContent>
            <Stack sx={{ gap: 2, pt: 1 }}>
              <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 2 }}>
                <FormTextField control={control} name="firstName" label="Nombre" autoFocus required fullWidth />
                <FormTextField control={control} name="lastName" label="Apellidos" required fullWidth />
              </Stack>
              <FormTextField
                control={control}
                name="email"
                label="Correo"
                type="email"
                autoComplete="off"
                required
                helperText={isEditing ? 'Si cambias el correo, deberá verificarse de nuevo.' : undefined}
                slotProps={{ htmlInput: { spellCheck: false, autoCapitalize: 'none' } }}
              />
              <FormTextField
                control={control}
                name="username"
                label="Nombre de usuario"
                required
                helperText="Sirve para iniciar sesión. Letras minúsculas, números, punto, guion o guion bajo."
                slotProps={{ htmlInput: { spellCheck: false, autoCapitalize: 'none' } }}
              />
              {!isEditing && (
                <>
                  <FormPasswordField
                    control={control}
                    name="temporaryPassword"
                    label="Contraseña temporal"
                    autoComplete="new-password"
                    required
                    helperText="Al menos 12 caracteres. La persona deberá cambiarla la primera vez que entre."
                  />
                  {roles && !isEditing && (
                    <FormMultiSelect
                      control={control}
                      name="roleIds"
                      label="Roles"
                      options={roles.options}
                      loading={roles.loading}
                      disabled={roles.failed}
                      placeholder="Busca y elige uno o varios roles"
                      noOptionsText="No hay roles activos"
                      helperText={
                        roles.failed
                          ? 'No pudimos cargar los roles. Puedes crear el usuario y asignarlos después en Permisos.'
                          : 'Solo aparecen roles activos. Puedes dejarlo vacío y asignarlos después en Permisos.'
                      }
                    />
                  )}
                  <Alert severity="info">
                    {roles
                      ? 'Comparte la contraseña temporal por un canal seguro. El usuario se crea activo con los roles que elijas.'
                      : 'Comparte la contraseña temporal por un canal seguro. El usuario se crea activo y sin roles: asígnalos en Permisos.'}
                  </Alert>
                </>
              )}
              {isEditing &&
                roles &&
                (roles.notEditable ? (
                  <Alert severity="info">
                    No puedes cambiar los roles de esta persona aquí: es tu propia cuenta o un Administrador TI.
                  </Alert>
                ) : (
                  <FormMultiSelect
                    control={control}
                    name="roleIds"
                    label="Roles"
                    options={roles.options}
                    loading={roles.loading}
                    disabled={roles.loading || roles.failed}
                    placeholder="Busca y elige uno o varios roles"
                    noOptionsText="No hay roles que puedas asignar"
                    helperText={
                      roles.failed
                        ? 'No pudimos cargar sus roles. Puedes guardar los demás datos y cambiarlos después en Permisos.'
                        : lockedNames
                          ? `También conserva ${lockedNames}: no puedes quitarlos porque no tienes todos sus permisos.`
                          : 'Solo aparecen roles activos cuyos permisos tienes.'
                    }
                  />
                ))}
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button variant="text" onClick={requestClose} disabled={saving}>
              Cancelar
            </Button>
            <Button type="submit" loading={saving}>
              {isEditing ? 'Guardar' : 'Crear usuario'}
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
