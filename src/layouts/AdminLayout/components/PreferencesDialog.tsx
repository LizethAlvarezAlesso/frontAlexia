import { useId } from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormLabel from '@mui/material/FormLabel';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import { useColorScheme } from '@mui/material/styles';

const MODES = [
  { value: 'light', label: 'Claro' },
  { value: 'dark', label: 'Oscuro' },
  { value: 'system', label: 'Igual que el dispositivo' },
] as const;

interface PreferencesDialogProps {
  open: boolean;
  onClose: () => void;
}

/** Preferencias visuales del navegador. Se aplican al momento. */
export function PreferencesDialog({ open, onClose }: PreferencesDialogProps) {
  const { mode = 'system', setMode } = useColorScheme();
  const titleId = useId();
  const labelId = useId();

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" aria-labelledby={titleId}>
      <DialogTitle id={titleId}>Preferencias</DialogTitle>
      <DialogContent>
        <FormControl>
          <FormLabel id={labelId}>Tema</FormLabel>
          <RadioGroup aria-labelledby={labelId} value={mode}>
            {MODES.map(({ value, label }) => (
              <FormControlLabel key={value} value={value} label={label} control={<Radio onChange={() => setMode(value)} />} />
            ))}
          </RadioGroup>
        </FormControl>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Listo</Button>
      </DialogActions>
    </Dialog>
  );
}
