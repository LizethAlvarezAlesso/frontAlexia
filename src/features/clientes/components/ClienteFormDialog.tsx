import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Stack from '@mui/material/Stack';
import { useForm } from 'react-hook-form';
import { FormSelect, FormTextField } from '@shared/ui';
import { clienteFormDefaults, clienteSchema, type ClienteFormValues } from '../schemas/cliente.schema';
import type { Cliente } from '../types';
import { estatusOptions } from './ClienteEstatusChip';

interface ClienteFormDialogProps {
  open: boolean;
  /** Si viene un cliente, el formulario está en modo edición. */
  cliente?: Cliente;
  saving?: boolean;
  onClose: () => void;
  onSubmit: (values: ClienteFormValues) => void;
}

export function ClienteFormDialog({ open, cliente, saving = false, onClose, onSubmit }: ClienteFormDialogProps) {
  const { control, handleSubmit, reset } = useForm<ClienteFormValues>({
    resolver: zodResolver(clienteSchema),
    defaultValues: clienteFormDefaults,
  });

  // Carga los datos al abrir (edición) o limpia (alta).
  useEffect(() => {
    if (!open) return;
    reset(
      cliente
        ? { nombre: cliente.nombre, email: cliente.email, telefono: cliente.telefono ?? '', estatus: cliente.estatus }
        : clienteFormDefaults,
    );
  }, [open, cliente, reset]);

  return (
    <Dialog open={open} onClose={saving ? undefined : onClose}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <DialogTitle>{cliente ? 'Editar cliente' : 'Nuevo cliente'}</DialogTitle>
        <DialogContent>
          <Stack sx={{ gap: 2, pt: 1 }}>
            <FormTextField control={control} name="nombre" label="Nombre completo" autoFocus />
            <FormTextField control={control} name="email" label="Correo" type="email" />
            <FormTextField control={control} name="telefono" label="Teléfono" />
            <FormSelect control={control} name="estatus" label="Estatus" options={estatusOptions} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button variant="text" onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button type="submit" loading={saving}>
            Guardar
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
