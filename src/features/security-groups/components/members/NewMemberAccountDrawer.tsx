import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import { useForm } from 'react-hook-form';
import { FormPasswordField, FormTextField, SideDrawer } from '@shared/ui';
import { memberAccountDefaults, memberAccountSchema, type MemberAccountFormValues } from '../../schemas/securityGroup.schema';
import { securityGroupErrorMessage } from '../../utils/securityGroupError.utils';

interface NewMemberAccountDrawerProps {
  open: boolean;
  groupName: string;
  saving?: boolean;
  error?: unknown;
  onClose: () => void;
  onSubmit: (values: MemberAccountFormValues) => void;
}

/**
 * Da de alta a una persona nueva que nace como integrante del grupo, sin roles: su acceso se
 * asigna después con «Administrar acceso». No busca en el directorio de usuarios.
 */
export function NewMemberAccountDrawer({ open, groupName, saving = false, error, onClose, onSubmit }: NewMemberAccountDrawerProps) {
  const { control, handleSubmit, reset } = useForm<MemberAccountFormValues>({
    resolver: zodResolver(memberAccountSchema),
    defaultValues: memberAccountDefaults,
  });

  useEffect(() => {
    if (open) reset(memberAccountDefaults);
  }, [open, reset]);

  return (
    <SideDrawer
      open={open}
      title="Nueva persona"
      description={`Crea una cuenta que nace como integrante de ${groupName}.`}
      busy={saving}
      onClose={onClose}
      onSubmit={(event) => void handleSubmit(onSubmit)(event)}
      actions={
        <>
          <Button variant="text" onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button type="submit" loading={saving}>
            Crear cuenta
          </Button>
        </>
      }
    >
      <Stack sx={{ gap: 2 }}>
        {error !== undefined && error !== null && <Alert severity="error">{securityGroupErrorMessage(error)}</Alert>}
        <FormTextField control={control} name="firstName" label="Nombre" autoFocus required fullWidth />
        <FormTextField control={control} name="lastName" label="Apellidos" required fullWidth />
        <FormTextField
          control={control}
          name="email"
          label="Correo"
          type="email"
          autoComplete="off"
          required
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
        <FormPasswordField
          control={control}
          name="temporaryPassword"
          label="Contraseña temporal"
          autoComplete="new-password"
          required
          helperText="Al menos 12 caracteres. La persona deberá cambiarla la primera vez que entre."
        />
        <Alert severity="info">
          La cuenta se crea activa y sin roles. Comparte la contraseña temporal por un canal seguro y después asígnale
          acceso con «Administrar acceso».
        </Alert>
      </Stack>
    </SideDrawer>
  );
}
