import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import { useForm } from 'react-hook-form';
import { FormPasswordField } from '@shared/ui';
import { temporaryPasswordFormSchema, type TemporaryPasswordValues } from '../schemas/user.schema';
import type { OrganizationUser } from '../types';

interface TemporaryPasswordDialogProps {
  user?: OrganizationUser;
  saving?: boolean;
  onClose: () => void;
  onSubmit: (values: TemporaryPasswordValues) => void;
}

/** Asigna una contraseña temporal a otra persona. */
export function TemporaryPasswordDialog({ user, saving = false, onClose, onSubmit }: TemporaryPasswordDialogProps) {
  const { control, handleSubmit, reset } = useForm<TemporaryPasswordValues>({
    resolver: zodResolver(temporaryPasswordFormSchema),
    defaultValues: { temporaryPassword: '' },
  });

  useEffect(() => {
    if (user) reset({ temporaryPassword: '' });
  }, [user, reset]);

  return (
    <Dialog open={user !== undefined} onClose={saving ? undefined : onClose} fullWidth maxWidth="xs">
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <DialogTitle>Asignar contraseña temporal</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 2 }}>
            {user?.name} deberá cambiarla al entrar. Sus sesiones abiertas se cerrarán.
          </DialogContentText>
          <FormPasswordField
            control={control}
            name="temporaryPassword"
            label="Contraseña temporal"
            autoComplete="new-password"
            autoFocus
            required
            helperText="Al menos 12 caracteres. Compártela por un canal seguro."
          />
        </DialogContent>
        <DialogActions>
          <Button variant="text" onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button type="submit" loading={saving}>
            Asignar contraseña
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
