import { useState } from 'react';
import Autocomplete from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';
import { useDebounce } from '@shared/hooks';
import { useUserSearch } from '../hooks/usePermissions';
import type { UserOption } from '../types';

interface UserPickerProps {
  value: UserOption | null;
  onChange: (user: UserOption | null) => void;
}

/** Busca personas por nombre o correo. */
export function UserPicker({ value, onChange }: UserPickerProps) {
  const [input, setInput] = useState('');
  const search = useDebounce(input);
  const { data = [], isFetching } = useUserSearch(search);

  return (
    <Autocomplete<UserOption>
      value={value}
      onChange={(_, user) => onChange(user)}
      inputValue={input}
      onInputChange={(_, text) => setInput(text)}
      options={data}
      filterOptions={(options) => options}
      loading={isFetching}
      getOptionLabel={(user) => `${user.name} · ${user.email}`}
      isOptionEqualToValue={(a, b) => a.id === b.id}
      noOptionsText="Nadie coincide con la búsqueda"
      loadingText="Buscando…"
      sx={{ maxWidth: 480 }}
      renderInput={(params) => <TextField {...params} label="Persona" placeholder="Nombre o correo" />}
    />
  );
}
