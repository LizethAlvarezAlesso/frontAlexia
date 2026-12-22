import { useState } from 'react';
import LockOutlined from '@mui/icons-material/LockOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { normalizeText } from '@shared/lib';
import { SearchField, SideDrawer } from '@shared/ui';
import type { AccessRole } from '../../types';

interface ManageUserRolesDrawerProps {
  open: boolean;
  personName: string;
  roles: readonly AccessRole[];
  saving: boolean;
  onClose: () => void;
  onSave: (roleIds: number[]) => void;
}

const lockReason = (role: AccessRole) =>
  !role.isActive ? 'Rol inactivo: no se puede asignar.' : !role.grantable ? 'No tienes todos los permisos de este rol.' : undefined;

/**
 * Borrador de los roles de una persona. Se inicia con lo guardado cada vez que se abre; cancelar lo
 * descarta. Solo se pueden agregar roles activos que quien edita puede dar (el backend lo vuelve a
 * validar); quitar un rol asignado siempre está permitido, como antes.
 */
function RolesForm({ personName, roles, saving, onClose, onSave }: Omit<ManageUserRolesDrawerProps, 'open'>) {
  const original = roles.filter((role) => role.assigned).map((role) => role.id);
  const [selected, setSelected] = useState<ReadonlySet<number>>(() => new Set(original));
  const [search, setSearch] = useState('');
  const needle = normalizeText(search);
  const visible = roles.filter((role) => !needle || normalizeText(`${role.name} ${role.code}`).includes(needle));
  const dirty = selected.size !== original.length || original.some((id) => !selected.has(id));

  const toggle = (id: number, checked: boolean) =>
    setSelected((current) => {
      const next = new Set(current);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });

  return (
    <SideDrawer
      open
      title="Administrar roles"
      description={`Elige los roles de ${personName}. Sus permisos efectivos se recalculan al guardar.`}
      busy={saving}
      onClose={onClose}
      actions={
        <>
          <Typography variant="body2" sx={{ color: 'text.secondary', mr: 'auto' }} aria-live="polite">
            {selected.size} {selected.size === 1 ? 'rol seleccionado' : 'roles seleccionados'}
          </Typography>
          <Button variant="text" onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button onClick={() => onSave([...selected])} disabled={!dirty} loading={saving}>
            Guardar roles
          </Button>
        </>
      }
    >
      <Stack sx={{ gap: 1.5 }}>
        <SearchField value={search} onChange={setSearch} placeholder="Buscar rol" />
        {visible.length === 0 ? (
          <Typography variant="body2" sx={{ color: 'text.secondary', py: 2, textAlign: 'center' }}>
            Ningún rol coincide con la búsqueda.
          </Typography>
        ) : (
          <Box component="ul" aria-label="Roles disponibles" sx={{ m: 0, p: 0, border: 1, borderColor: 'divider', borderRadius: 1 }}>
            {visible.map((role) => {
              const checked = selected.has(role.id);
              const reason = lockReason(role);
              const disabled = saving || (!checked && reason !== undefined);
              const inputId = `user-role-${role.id}`;
              return (
                <Box component="li" key={role.id} sx={{ listStyle: 'none', borderBottom: 1, borderColor: 'divider', '&:last-of-type': { borderBottom: 0 } }}>
                  <Box
                    component="label"
                    htmlFor={inputId}
                    sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 2, py: 1, cursor: disabled ? 'default' : 'pointer', '&:hover': disabled ? undefined : { bgcolor: 'action.hover' } }}
                  >
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Stack direction="row" sx={{ gap: 0.75, alignItems: 'center', flexWrap: 'wrap' }}>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {role.name}
                        </Typography>
                        {role.isSystem && <Chip size="small" variant="outlined" icon={<LockOutlined />} label="Plataforma" />}
                        {!role.isActive && <Chip size="small" variant="outlined" label="Inactivo" />}
                      </Stack>
                      <Typography variant="caption" sx={{ color: 'text.secondary', fontFamily: 'monospace', display: 'block' }}>
                        {role.code}
                      </Typography>
                      {reason && !checked && (
                        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', fontStyle: 'italic' }}>
                          {reason}
                        </Typography>
                      )}
                    </Box>
                    <Checkbox
                      id={inputId}
                      edge="end"
                      checked={checked}
                      disabled={disabled}
                      onChange={(event) => toggle(role.id, event.target.checked)}
                      slotProps={{ input: { 'aria-label': role.name } }}
                    />
                  </Box>
                </Box>
              );
            })}
          </Box>
        )}
      </Stack>
    </SideDrawer>
  );
}

/** Panel lateral para cambiar los roles de una persona (ancho completo en móvil). */
export function ManageUserRolesDrawer({ open, ...props }: ManageUserRolesDrawerProps) {
  // Se monta al abrir: cada apertura parte de lo guardado.
  return open ? <RolesForm {...props} /> : null;
}
