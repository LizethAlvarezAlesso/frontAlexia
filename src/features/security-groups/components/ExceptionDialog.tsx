import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import FormControlLabel from '@mui/material/FormControlLabel';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import Stack from '@mui/material/Stack';
import { Controller, useForm } from 'react-hook-form';
import { FormTextField } from '@shared/ui';
import { exceptionSchema, toDateInput, type ExceptionFormValues } from '../schemas/securityGroup.schema';
import type { CatalogPermission, GroupException } from '../types';
import { securityGroupErrorMessage } from '../utils/securityGroupError.utils';

interface ExceptionDialogProps {
  permission?: CatalogPermission;
  /** La excepción vigente, si existe: se edita o se quita. */
  current?: GroupException;
  memberName: string;
  /** Solo un Administrador TI (administrador global) crea, cambia o quita una excepción DENY. */
  canSetDeny: boolean;
  saving?: boolean;
  removing?: boolean;
  error?: unknown;
  onClose: () => void;
  onSubmit: (values: ExceptionFormValues) => void;
  onRemove: () => void;
}

/** Excepción individual sobre un permiso del catálogo: concederlo (ALLOW) o negarlo (DENY). */
export function ExceptionDialog({
  permission,
  current,
  memberName,
  canSetDeny,
  saving = false,
  removing = false,
  error,
  onClose,
  onSubmit,
  onRemove,
}: ExceptionDialogProps) {
  const { control, handleSubmit, reset } = useForm<ExceptionFormValues>({
    resolver: zodResolver(exceptionSchema),
    defaultValues: { effect: 'ALLOW', reason: '', validUntil: '' },
  });

  useEffect(() => {
    if (permission) {
      reset({
        effect: current?.effect ?? 'ALLOW',
        reason: current?.reason ?? '',
        validUntil: toDateInput(current?.validUntil ?? null),
      });
    }
  }, [permission, current, reset]);

  const lockedDeny = current?.effect === 'DENY' && !canSetDeny;
  const busy = saving || removing;

  return (
    <Dialog open={permission !== undefined} onClose={busy ? undefined : onClose} fullWidth maxWidth="sm" aria-labelledby="exception-title">
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <DialogTitle id="exception-title">Excepción: {permission?.name}</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 2 }}>
            Aplica solo a {memberName} y prevalece sobre sus roles en el grupo. Negar siempre gana.
          </DialogContentText>
          {error !== undefined && error !== null && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {securityGroupErrorMessage(error)}
            </Alert>
          )}
          {lockedDeny && (
            <Alert severity="info" sx={{ mb: 2 }}>
              Solo un Administrador TI cambia o quita una excepción que niega el permiso.
            </Alert>
          )}
          <Stack sx={{ gap: 2 }}>
            <Controller
              control={control}
              name="effect"
              render={({ field }) => (
                <RadioGroup {...field} row aria-label="Efecto de la excepción">
                  <FormControlLabel value="ALLOW" control={<Radio />} label="Conceder" disabled={lockedDeny} />
                  <FormControlLabel value="DENY" control={<Radio />} label="Negar" disabled={!canSetDeny} />
                </RadioGroup>
              )}
            />
            <FormTextField control={control} name="reason" label="Motivo" required multiline minRows={2} disabled={lockedDeny} />
            <FormTextField
              control={control}
              name="validUntil"
              label="Vigente hasta"
              type="date"
              disabled={lockedDeny}
              helperText="Déjalo vacío para que no venza."
              slotProps={{ inputLabel: { shrink: true } }}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          {current && !lockedDeny && (
            <Button color="error" variant="text" onClick={onRemove} loading={removing} disabled={saving} sx={{ mr: 'auto' }}>
              Quitar excepción
            </Button>
          )}
          <Button variant="text" onClick={onClose} disabled={busy}>
            Cancelar
          </Button>
          <Button type="submit" loading={saving} disabled={removing || lockedDeny}>
            Guardar excepción
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
