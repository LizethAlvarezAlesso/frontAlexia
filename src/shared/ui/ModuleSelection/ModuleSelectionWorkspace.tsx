import { useState } from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { normalizeText } from '@shared/lib';
import { SearchField } from '../SearchField/SearchField';
import { ModuleItemsAccordion } from './ModuleItemsAccordion';
import { ModuleItemsPanel } from './ModuleItemsPanel';
import { ModuleNavTree } from './ModuleNavTree';
import { flattenModules } from './selection.utils';
import type { ItemListSlots, SelectionController, SelectionModule, SelectionTerminology } from './types';

export interface ModuleSelectionWorkspaceProps extends ItemListSlots {
  modules: readonly SelectionModule[];
  selection: SelectionController;
  terminology: SelectionTerminology;
}

/**
 * Selección por módulos: navegación a la izquierda y elementos del módulo a la derecha; en
 * pantallas medianas y pequeñas, acordeones. Ambas vistas usan la misma selección: cambiar el
 * tamaño de la ventana no pierde nada.
 */
export function ModuleSelectionWorkspace({ modules, selection, terminology, filters, renderItem }: ModuleSelectionWorkspaceProps) {
  const theme = useTheme();
  const compact = useMediaQuery(theme.breakpoints.down('md'));
  const flat = flattenModules(modules);
  const withItems = flat.filter((entry) => entry.module.items.length > 0);
  const [moduleKey, setModuleKey] = useState<string>();
  const [moduleSearch, setModuleSearch] = useState('');

  const current = withItems.find((entry) => entry.module.key === moduleKey) ?? (compact ? undefined : withItems[0]);

  if (compact) {
    const needle = normalizeText(moduleSearch);
    const matches = withItems.filter(
      (entry) =>
        !needle || normalizeText(`${entry.path.join(' ')} ${entry.module.name} ${entry.module.code}`).includes(needle),
    );
    return (
      <Stack sx={{ gap: 1 }}>
        <SearchField value={moduleSearch} onChange={setModuleSearch} placeholder="Buscar módulo" />
        {matches.length === 0 ? (
          <Typography variant="body2" sx={{ color: 'text.secondary', p: 1 }}>
            Ningún módulo coincide.
          </Typography>
        ) : (
          matches.map((entry) => (
            <ModuleItemsAccordion
              key={entry.module.key}
              module={entry.module}
              path={entry.path}
              expanded={entry.module.key === moduleKey}
              onExpand={(expanded) => setModuleKey(expanded ? entry.module.key : undefined)}
              selection={selection}
              terminology={terminology}
              filters={filters}
              renderItem={renderItem}
            />
          ))
        )}
      </Stack>
    );
  }

  return (
    <Paper
      variant="outlined"
      sx={{
        display: 'grid',
        gridTemplateColumns: 'minmax(240px, 300px) minmax(0, 1fr)',
        height: 'min(68vh, 720px)',
        minHeight: 420,
        overflow: 'hidden',
      }}
    >
      <Box sx={{ borderRight: 1, borderColor: 'divider', minHeight: 0 }}>
        <ModuleNavTree
          modules={modules}
          selectedKey={current?.module.key}
          selected={selection.selected}
          onSelect={setModuleKey}
        />
      </Box>
      <Box sx={{ overflowY: 'auto', p: 2, minHeight: 0 }}>
        {current && (
          <ModuleItemsPanel
            key={current.module.key}
            module={current.module}
            path={current.path}
            selection={selection}
            terminology={terminology}
            filters={filters}
            renderItem={renderItem}
          />
        )}
      </Box>
    </Paper>
  );
}
