import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { Controller, useForm } from 'react-hook-form';
import { FormTextField, LoadingState, SideDrawer } from '@shared/ui';
import { adminSchema, toDateInput, type AdminFormValues } from '../../schemas/securityGroup.schema';
import type { GroupAdmin, GroupMember } from '../../types';
import { securityGroupErrorMessage } from '../../utils/securityGroupError.utils';

interface DelegateAdminDrawerProps {
  open: boolean;
  /** Integrantes elegibles: un delegado debe ser integrante del grupo. */
  members: GroupMember[];
  loadingMembers?: boolean;
  /** Nombramiento a renovar; sin él, se designa a alguien nuevo. */
  admin?: GroupAdmin;
  /** Quienes ya administran el grupo no se ofrecen de nuevo. */
  currentAdminIds: ReadonlySet<number>;
  saving?: boolean;
  error?: unknown;
  onClose: () => void;
  onSubmit: (values: AdminFormValues) => void;
}

/** Delegar la administración a un integrante, o cambiar la vigencia de un nombramiento. */
export function DelegateAdminDrawer({
  open,
  members,
  loadingMembers = false,
  admin,
  currentAdminIds,
  saving = false,
  error,
  onClose,
  onSubmit,
}: DelegateAdminDrawerProps) {
  const { control, handleSubmit, reset } = useForm<AdminFormValues>({
    resolver: zodResolver(adminSchema),
    defaultValues: { userId: 0, validUntil: '' },
  });

  useEffect(() => {
    if (open) reset({ userId: admin?.userId ?? 0, validUntil: toDateInput(admin?.validUntil ?? null) });
  }, [open, admin, reset]);

  const eligible = members.filter((member) => !currentAdminIds.has(member.userId));

  return (
    <SideDrawer
      open={open}
      title={admin ? `Cambiar vigencia de ${admin.displayName}` : 'Delegar administración'}
      description="Un administrador delegado asigna a los integrantes roles y permisos del catálogo del grupo, crea cuentas nuevas en el grupo y retira integrantes. No agrega personas que ya existen ni administra cuentas."
      busy={saving}
      onClose={onClose}
      onSubmit={(event) => void handleSubmit(onSubmit)(event)}
      actions={
        <>
          <Button variant="text" onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button type="submit" loading={saving} disabled={!admin && eligible.length === 0}>
            {admin ? 'Guardar vigencia' : 'Delegar administración'}
          </Button>
        </>
      }
    >
      <Stack sx={{ gap: 2 }}>
        {error !== undefined && error !== null && <Alert severity="error">{securityGroupErrorMessage(error)}</Alert>}
        {!admin &&
          (loadingMembers ? (
            <LoadingState />
          ) : eligible.length === 0 ? (
            <Alert severity="info">
              {members.length === 0
                ? 'Primero agrega integrantes al grupo: solo ellos pueden administrarlo.'
                : 'Todos los integrantes ya administran el grupo.'}
            </Alert>
          ) : (
            <Controller
              control={control}
              name="userId"
              render={({ field, fieldState }) => (
                <TextField
                  select
                  label="Integrante"
                  required
                  value={field.value > 0 ? String(field.value) : ''}
                  onChange={(event) => field.onChange(Number(event.target.value))}
                  onBlur={field.onBlur}
                  inputRef={field.ref}
                  error={fieldState.error !== undefined}
                  helperText={fieldState.error?.message}
                >
                  {eligible.map((member) => (
                    <MenuItem key={member.userId} value={String(member.userId)}>
                      {member.displayName} ({member.email})
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
          ))}
        <FormTextField
          control={control}
          name="validUntil"
          label="Vigente hasta"
          type="date"
          helperText="Déjalo vacío para que no venza. El nombramiento termina al final del día elegido."
          slotProps={{ inputLabel: { shrink: true } }}
        />
      </Stack>
    </SideDrawer>
  );
}
