import { useId, useState, type KeyboardEvent } from 'react';
import Search from '@mui/icons-material/Search';
import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import Divider from '@mui/material/Divider';
import InputAdornment from '@mui/material/InputAdornment';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { normalizeText } from '@shared/lib';
import { visuallyHidden } from '@shared/theme';
import type { Command } from '../types/command.types';

const GROUPS: readonly Command['group'][] = ['Páginas', 'Acciones'];

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  commands: Command[];
}

/** Buscador global. El foco permanece en el campo; las flechas recorren los resultados. */
export function CommandPalette({ open, onClose, commands }: CommandPaletteProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-label="Buscar en Alexia"
      sx={{ '& .MuiDialog-container': { alignItems: 'flex-start' } }}
      slotProps={{ paper: { sx: { mx: 2, mt: { xs: 2, sm: 10 }, width: 'calc(100% - 32px)' } } }}
    >
      {/* Se desmonta al cerrar: cada apertura empieza con la búsqueda limpia. */}
      <PaletteContent commands={commands} onClose={onClose} />
    </Dialog>
  );
}

function PaletteContent({ commands, onClose }: Omit<CommandPaletteProps, 'open'>) {
  const baseId = useId();
  const [search, setSearch] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const query = normalizeText(search);
  const results = GROUPS.flatMap((group) =>
    commands.filter(
      (command) =>
        command.group === group &&
        normalizeText(`${command.label} ${command.hint ?? ''} ${command.keywords ?? ''}`).includes(query),
    ),
  );

  const listId = `${baseId}-list`;
  const getOptionId = (index: number) => `${baseId}-option-${index}`;

  const run = (command: Command) => {
    onClose();
    command.run();
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (results.length === 0) return;
    const last = results.length - 1;
    const targets: Record<string, number> = {
      ArrowDown: activeIndex === last ? 0 : activeIndex + 1,
      ArrowUp: activeIndex === 0 ? last : activeIndex - 1,
    };
    if (event.key === 'Enter') {
      event.preventDefault();
      run(results[activeIndex]);
      return;
    }
    const target = targets[event.key];
    if (target === undefined) return;
    event.preventDefault();
    setActiveIndex(target);
    document.getElementById(getOptionId(target))?.scrollIntoView({ block: 'nearest' });
  };

  return (
    <>
      <TextField
        autoFocus
        value={search}
        onChange={(event) => {
          setSearch(event.target.value);
          setActiveIndex(0);
        }}
        onKeyDown={handleKeyDown}
        placeholder="Buscar páginas y acciones"
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <Search />
              </InputAdornment>
            ),
          },
          htmlInput: {
            role: 'combobox',
            'aria-label': 'Buscar páginas y acciones',
            'aria-expanded': true,
            'aria-autocomplete': 'list',
            'aria-controls': listId,
            'aria-activedescendant': results.length > 0 ? getOptionId(activeIndex) : undefined,
            autoComplete: 'off',
          },
        }}
        sx={{ p: 2 }}
      />
      <Divider />
      <List id={listId} role="listbox" aria-label="Resultados" component="div" sx={{ p: 1, maxHeight: 'min(400px, 60dvh)', overflowY: 'auto' }}>
        {GROUPS.map((group) => {
          const entries = results.map((command, index) => ({ command, index })).filter(({ command }) => command.group === group);
          if (entries.length === 0) return null;
          return (
            <Box key={group} role="group" aria-label={group}>
              <Typography variant="caption" aria-hidden component="div" sx={{ px: 1.5, py: 0.75, fontWeight: 600, color: 'text.secondary' }}>
                {group}
              </Typography>
              {entries.map(({ command, index }) => (
                <ListItemButton
                  key={command.id}
                  component="div"
                  role="option"
                  id={getOptionId(index)}
                  tabIndex={-1}
                  selected={index === activeIndex}
                  aria-selected={index === activeIndex}
                  onPointerMove={() => setActiveIndex(index)}
                  onClick={() => run(command)}
                  sx={(theme) => ({ minHeight: theme.alexia.layout.touchTarget, px: 1.5, borderRadius: `${theme.alexia.radius.sm}px` })}
                >
                  <ListItemIcon sx={{ minWidth: 40 }}>{command.icon}</ListItemIcon>
                  <ListItemText primary={command.label} />
                  {command.hint && (
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      {command.hint}
                    </Typography>
                  )}
                </ListItemButton>
              ))}
            </Box>
          );
        })}
      </List>
      {results.length === 0 && (
        <Typography sx={{ px: 2, pb: 3, textAlign: 'center', color: 'text.secondary' }}>
          No hay resultados para «{search.trim()}»
        </Typography>
      )}
      <Box role="status" sx={visuallyHidden}>
        {query && `${results.length} ${results.length === 1 ? 'resultado' : 'resultados'}`}
      </Box>
    </>
  );
}
