import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormLabel from '@mui/material/FormLabel';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import Stack from '@mui/material/Stack';
import { Controller, useForm } from 'react-hook-form';
import { FormTextField } from '@shared/ui';
import { exceptionSchema, type ExceptionFormValues } from '../schemas/permission.schema';
import type { AccessPermission, ExceptionEffect } from '../types';

interface ExceptionDialogProps {
  open: boolean;
  permission?: AccessPermission;
  personName: string;
  effect: ExceptionEffect;
  saving?: boolean;
  onClose: () => void;
  onSubmit: (values: ExceptionFormValues) => void;
}

const today = () => new Date().toISOString().slice(0, 10);

/** Concede (ALLOW) o niega (DENY) un permiso a una persona, con motivo y vencimiento opcional. */
export function ExceptionDialog({ open, permission, personName, effect, saving = false, onClose, onSubmit }: ExceptionDialogProps) {
  const { control, handleSubmit, reset } = useForm<ExceptionFormValues>({
    resolver: zodResolver(exceptionSchema),
    defaultValues: { effect, reason: '', validUntil: '' },
  });

  useEffect(() => {
    if (!open) return;
    const current = permission?.exception;
    reset({
      effect: current?.effect ?? effect,
      reason: current?.reason ?? '',
      validUntil: current?.validUntil?.slice(0, 10) ?? '',
    });
  }, [open, permission, effect, reset]);

  return (
    <Dialog open={open} onClose={saving ? undefined : onClose} fullWidth maxWidth="sm">
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <DialogTitle>
          Excepción: {permission ? `${permission.moduleName} › ${permission.name}` : ''}
        </DialogTitle>
        <DialogContent>
          <Stack sx={{ gap: 2, pt: 1 }}>
            <Controller
              name="effect"
              control={control}
              render={({ field }) => (
                <Stack>
                  <FormLabel id="exception-effect">Para {personName}</FormLabel>
                  <RadioGroup {...field} aria-labelledby="exception-effect">
                    <FormControlLabel value="ALLOW" control={<Radio />} label="Permitir, aunque sus roles no lo den" />
                    <FormControlLabel value="DENY" control={<Radio />} label="Denegar, aunque sus roles lo den" />
                  </RadioGroup>
                </Stack>
              )}
            />
            <Alert severity="info">Una excepción «Denegar» siempre gana sobre los roles.</Alert>
            <FormTextField control={control} name="reason" label="Motivo" required multiline minRows={2} autoFocus />
            <FormTextField
              control={control}
              name="validUntil"
              label="Vence el"
              type="date"
              helperText="Opcional. Sin fecha, dura hasta que alguien la quite."
              slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: today() } }}
            />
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
