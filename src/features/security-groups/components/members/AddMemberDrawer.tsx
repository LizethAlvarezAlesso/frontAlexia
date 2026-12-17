import { useState } from 'react';
import CheckCircleOutlined from '@mui/icons-material/CheckCircleOutlined';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import Radio from '@mui/material/Radio';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useDebounce } from '@shared/hooks';
import { LoadingState, SearchField, SideDrawer } from '@shared/ui';
import { GROUP_PAGE_SIZE_MAX } from '../../constants';
import { useGroupMembers, useUserSearch } from '../../hooks/useSecurityGroups';
import type { UserCandidate } from '../../types';
import { isForbidden, securityGroupErrorMessage } from '../../utils/securityGroupError.utils';
import { PersonCell } from '../PersonCell';

interface AddMemberDrawerProps {
  open: boolean;
  groupId: number;
  groupName: string;
  saving?: boolean;
  error?: unknown;
  onClose: () => void;
  onSubmit: (user: UserCandidate) => void;
}

/**
 * Busca a una persona activa y la incorpora al grupo. El backend agrega a una persona por
 * operación, así que la selección es individual. Quien ya es integrante aparece marcado.
 */
export function AddMemberDrawer({ open, groupId, groupName, saving = false, error, onClose, onSubmit }: AddMemberDrawerProps) {
  const [input, setInput] = useState('');
  const [selected, setSelected] = useState<UserCandidate | null>(null);
  const search = useDebounce(input);
  const searching = open && search.trim() !== '';
  const candidates = useUserSearch(search, searching);
  // Mismo término sobre los integrantes: identifica a quien ya pertenece al grupo.
  const members = useGroupMembers(groupId, { page: 0, pageSize: GROUP_PAGE_SIZE_MAX, search }, searching);
  const memberIds = new Set((members.data?.items ?? []).map((member) => member.userId));

  const close = () => {
    if (saving) return;
    setInput('');
    setSelected(null);
    onClose();
  };

  const results = candidates.data ?? [];

  return (
    <SideDrawer
      open={open}
      title="Agregar integrante"
      description={`La persona se incorpora a ${groupName} sin roles. Un administrador del grupo le asigna después su acceso.`}
      busy={saving}
      onClose={close}
      onSubmit={(event) => {
        event.preventDefault();
        if (selected) onSubmit(selected);
      }}
      actions={
        <>
          <Typography variant="body2" sx={{ color: 'text.secondary', mr: 'auto', alignSelf: 'center' }} aria-live="polite">
            {selected ? '1 persona seleccionada' : 'Ninguna persona seleccionada'}
          </Typography>
          <Button variant="text" onClick={close} disabled={saving}>
            Cancelar
          </Button>
          <Button type="submit" loading={saving} disabled={selected === null}>
            Agregar
          </Button>
        </>
      }
    >
      <Stack sx={{ gap: 2 }}>
        {error !== undefined && error !== null && <Alert severity="error">{securityGroupErrorMessage(error)}</Alert>}
        <SearchField value={input} onChange={setInput} placeholder="Buscar por nombre o correo" />
        {candidates.error ? (
          <Alert severity="error">
            {isForbidden(candidates.error)
              ? 'Para buscar personas necesitas el permiso de consulta de usuarios.'
              : 'No pudimos buscar personas. Inténtalo de nuevo.'}
          </Alert>
        ) : !searching ? (
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Escribe un nombre o correo para buscar entre las personas activas.
          </Typography>
        ) : candidates.isLoading ? (
          <LoadingState />
        ) : results.length === 0 ? (
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Ninguna persona activa coincide.
          </Typography>
        ) : (
          <List aria-label="Personas encontradas" disablePadding>
            {results.map((user) => {
              const isMember = memberIds.has(user.id);
              const isSelected = selected?.id === user.id;
              return (
                <ListItemButton
                  key={user.id}
                  selected={isSelected}
                  disabled={isMember}
                  onClick={() => setSelected(user)}
                  sx={{ borderRadius: 1, gap: 1 }}
                  aria-label={isMember ? `${user.name}, ya es integrante` : user.name}
                >
                  <Radio checked={isSelected} tabIndex={-1} size="small" slotProps={{ input: { 'aria-hidden': true } }} />
                  <PersonCell name={user.name} email={user.email} />
                  {isMember && (
                    <Stack direction="row" sx={{ ml: 'auto', gap: 0.5, alignItems: 'center', color: 'text.secondary' }}>
                      <CheckCircleOutlined fontSize="small" aria-hidden />
                      <Typography variant="caption">Ya es integrante</Typography>
                    </Stack>
                  )}
                </ListItemButton>
              );
            })}
          </List>
        )}
      </Stack>
    </SideDrawer>
  );
}
