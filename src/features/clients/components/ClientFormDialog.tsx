import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Stack from '@mui/material/Stack';
import { useForm } from 'react-hook-form';
import { useDisclosure } from '@shared/hooks';
import { ConfirmDialog, FormSelect, FormTextField } from '@shared/ui';
import { CLIENT_STATUSES } from '../constants';
import { clientFormDefaults, clientSchema, type ClientFormValues } from '../schemas/client.schema';
import type { Client, ClientStatus } from '../types';

const statusOptions = (Object.keys(CLIENT_STATUSES) as ClientStatus[]).map((value) => ({
  value,
  label: CLIENT_STATUSES[value].label,
}));

interface ClientFormDialogProps {
  open: boolean;
  /** Si viene un cliente, el formulario está en modo edición. */
  client?: Client;
  saving?: boolean;
  onClose: () => void;
  onSubmit: (values: ClientFormValues) => void;
}

export function ClientFormDialog({ open, client, saving = false, onClose, onSubmit }: ClientFormDialogProps) {
  const {
    control,
    handleSubmit,
    reset,
    formState: { isDirty },
  } = useForm<ClientFormValues>({
    resolver: zodResolver(clientSchema),
    defaultValues: clientFormDefaults,
  });
  const discardDialog = useDisclosure();

  // Carga los datos al abrir (edición) o limpia (alta).
  useEffect(() => {
    if (!open) return;
    reset(
      client
        ? { name: client.name, email: client.email, phone: client.phone ?? '', status: client.status }
        : clientFormDefaults,
    );
  }, [open, client, reset]);

  const requestClose = () => {
    if (saving) return;
    if (isDirty) discardDialog.open();
    else onClose();
  };

  return (
    <>
      <Dialog open={open} onClose={requestClose}>
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <DialogTitle>{client ? 'Editar cliente' : 'Nuevo cliente'}</DialogTitle>
          <DialogContent>
            <Stack sx={{ gap: 2, pt: 1 }}>
              <FormTextField control={control} name="name" label="Nombre completo" autoFocus />
              <FormTextField control={control} name="email" label="Correo" type="email" />
              <FormTextField control={control} name="phone" label="Teléfono" />
              <FormSelect control={control} name="status" label="Estatus" options={statusOptions} />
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
