import LockOutlined from '@mui/icons-material/LockOutlined';
import Autocomplete from '@mui/material/Autocomplete';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { normalizeText } from '@shared/lib';
import type { MatrixRole } from '../../types';

interface RoleSelectorProps {
  roles: readonly MatrixRole[];
  value: MatrixRole | null;
  loading?: boolean;
  onChange: (role: MatrixRole | null) => void;
}

/** Elige el rol a editar. Busca por nombre o código; los roles de la plataforma llevan candado. */
export function RoleSelector({ roles, value, loading = false, onChange }: RoleSelectorProps) {
  return (
    <Autocomplete
      options={roles}
      value={value}
      loading={loading}
      onChange={(_, role) => onChange(role)}
      getOptionLabel={(role) => role.name}
      isOptionEqualToValue={(option, selected) => option.id === selected.id}
      filterOptions={(options, { inputValue }) => {
        const term = normalizeText(inputValue);
        return options.filter((role) => normalizeText(`${role.name} ${role.code}`).includes(term));
      }}
      noOptionsText="Ningún rol coincide"
      loadingText="Cargando roles…"
      sx={{ minWidth: { xs: '100%', sm: 300 }, flex: { sm: '0 1 380px' } }}
      renderOption={({ key, ...props }, role) => (
        <Box component="li" key={key} {...props}>
          <Stack direction="row" sx={{ gap: 1, alignItems: 'center', minWidth: 0, width: '100%' }}>
            {role.isSystem && <LockOutlined fontSize="small" sx={{ color: 'text.secondary' }} aria-hidden />}
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography variant="body2" noWrap>
                {role.name}
              </Typography>
              <Typography variant="caption" noWrap sx={{ color: 'text.secondary', fontFamily: 'monospace' }}>
                {role.code}
              </Typography>
            </Box>
            {role.isSystem && <Chip size="small" variant="outlined" label="Plataforma" />}
            {!role.isActive && <Chip size="small" variant="outlined" label="Inactivo" />}
          </Stack>
        </Box>
      )}
      renderInput={(params) => <TextField {...params} label="Rol" placeholder="Buscar rol" />}
    />
  );
}
