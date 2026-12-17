import { useState } from 'react';
import Box from '@mui/material/Box';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import { normalizeText } from '@shared/lib';
import { SearchField } from '@shared/ui';
import type { ModuleIcon } from '@features/modules';
import type { PermissionItem } from '../../types';
import type { ModuleGroup } from '../../utils/permission.utils';
import { ModuleBadge } from './ModuleBadge';

interface PermissionModuleListProps {
  modules: readonly ModuleGroup<PermissionItem>[];
  selectedId: number | undefined;
  selected: ReadonlySet<number>;
  /** Ícono por código de módulo; sin entrada, el genérico. */
  icons: ReadonlyMap<string, ModuleIcon | null>;
  onSelect: (moduleId: number) => void;
}

export const moduleMatches = (module: ModuleGroup<PermissionItem>, term: string) => {
  const needle = normalizeText(term);
  return !needle || normalizeText(`${module.moduleName} ${module.moduleCode}`).includes(needle);
};

/** Navegación por módulos con su avance (asignados/total). Scroll propio: no estira la página. */
export function PermissionModuleList({ modules, selectedId, selected, icons, onSelect }: PermissionModuleListProps) {
  const [search, setSearch] = useState('');
  const visible = modules.filter((module) => moduleMatches(module, search));

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: 0, height: '100%' }}>
      <Box sx={{ p: 1.5, pb: 1 }}>
        <Typography variant="overline" component="h3" sx={{ color: 'text.secondary', display: 'block' }}>
          Módulos
        </Typography>
        <SearchField value={search} onChange={setSearch} placeholder="Buscar módulo" />
      </Box>
      <Box sx={{ overflowY: 'auto', flex: 1, minHeight: 0 }}>
        {visible.length === 0 ? (
          <Typography variant="body2" sx={{ color: 'text.secondary', p: 2 }}>
            Ningún módulo coincide.
          </Typography>
        ) : (
          <List dense aria-label="Módulos" sx={{ px: 1 }}>
            {visible.map((module) => {
              const isSelected = module.moduleId === selectedId;
              const assigned = module.items.filter((permission) => selected.has(permission.id)).length;
              return (
                <ListItemButton
                  key={module.moduleId}
                  selected={isSelected}
                  aria-current={isSelected ? 'true' : undefined}
                  onClick={() => onSelect(module.moduleId)}
                  sx={{ borderRadius: 1, mb: 0.25 }}
                >
                  <ListItemIcon sx={{ minWidth: 40 }}>
                    <ModuleBadge icon={icons.get(module.moduleCode) ?? null} selected={isSelected} />
                  </ListItemIcon>
                  <ListItemText
                    primary={module.moduleName}
                    secondary={module.moduleCode}
                    slotProps={{
                      primary: { noWrap: true, sx: { fontWeight: isSelected ? 600 : 400 } },
                      secondary: { noWrap: true, sx: { fontFamily: 'monospace', fontSize: 11 } },
                    }}
                  />
                  <Typography
                    variant="caption"
                    sx={{ color: 'text.secondary', ml: 1, fontVariantNumeric: 'tabular-nums' }}
                    aria-label={`${assigned} de ${module.items.length} asignados`}
                  >
                    {assigned}/{module.items.length}
                  </Typography>
                </ListItemButton>
              );
            })}
          </List>
        )}
      </Box>
    </Box>
  );
}
