import { useState } from 'react';
import ExpandMoreOutlined from '@mui/icons-material/ExpandMoreOutlined';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import { normalizeText } from '@shared/lib';
import { SearchField } from '../SearchField/SearchField';
import { ModuleBadge } from './ModuleBadge';
import { filterTree, flattenModules, moduleTotals } from './selection.utils';
import type { SelectionModule } from './types';

export interface ModuleNavTreeProps {
  modules: readonly SelectionModule[];
  selectedKey: string | undefined;
  selected: ReadonlySet<number>;
  onSelect: (key: string) => void;
}

interface NodeProps {
  module: SelectionModule;
  depth: number;
  selectedKey: string | undefined;
  selected: ReadonlySet<number>;
  expanded: (key: string) => boolean;
  onToggleExpand: (key: string) => void;
  onSelect: (key: string) => void;
}

function NavNode({ module, depth, selectedKey, selected, expanded, onToggleExpand, onSelect }: NodeProps) {
  const children = module.children ?? [];
  const hasChildren = children.length > 0;
  const isOpen = hasChildren && expanded(module.key);
  const isSelected = module.key === selectedKey;
  const totals = moduleTotals(module, selected);
  const groupId = `module-nav-${module.key}`;
  // Un módulo sin elementos propios solo agrupa: pulsarlo despliega a sus hijos.
  const selectable = module.items.length > 0;

  return (
    <Box component="li" sx={{ listStyle: 'none' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 0.25 }}>
        <ListItemButton
          selected={isSelected}
          aria-current={isSelected ? 'true' : undefined}
          aria-expanded={!selectable && hasChildren ? isOpen : undefined}
          aria-controls={!selectable && hasChildren ? groupId : undefined}
          onClick={() => (selectable ? onSelect(module.key) : onToggleExpand(module.key))}
          sx={{ borderRadius: 1, pl: 1 + depth * 2, minWidth: 0 }}
        >
          <ListItemIcon sx={{ minWidth: 40 }}>
            <ModuleBadge icon={module.icon} selected={isSelected} />
          </ListItemIcon>
          <ListItemText
            primary={module.name}
            secondary={module.code}
            slotProps={{
              primary: { noWrap: true, sx: { fontWeight: isSelected ? 600 : 400 } },
              secondary: { noWrap: true, sx: { fontFamily: 'monospace', fontSize: 11 } },
            }}
          />
          <Typography
            variant="caption"
            sx={{ color: 'text.secondary', ml: 1, fontVariantNumeric: 'tabular-nums' }}
            aria-label={`${totals.selected} de ${totals.total}`}
          >
            {totals.selected}/{totals.total}
          </Typography>
        </ListItemButton>
        {hasChildren && selectable && (
          <IconButton
            size="small"
            aria-label={`${isOpen ? 'Contraer' : 'Desplegar'} ${module.name}`}
            aria-expanded={isOpen}
            aria-controls={groupId}
            onClick={() => onToggleExpand(module.key)}
          >
            <ExpandMoreOutlined
              fontSize="small"
              sx={(theme) => ({
                transform: isOpen ? 'rotate(180deg)' : 'none',
                transition: theme.transitions.create('transform', { duration: theme.transitions.duration.shorter }),
              })}
            />
          </IconButton>
        )}
        {hasChildren && !selectable && (
          <ExpandMoreOutlined
            aria-hidden
            fontSize="small"
            sx={(theme) => ({
              mx: 1,
              color: 'text.secondary',
              transform: isOpen ? 'rotate(180deg)' : 'none',
              transition: theme.transitions.create('transform', { duration: theme.transitions.duration.shorter }),
            })}
          />
        )}
      </Box>
      {isOpen && (
        <Box component="ul" id={groupId} sx={{ m: 0, p: 0 }}>
          {children.map((child) => (
            <NavNode
              key={child.key}
              module={child}
              depth={depth + 1}
              selectedKey={selectedKey}
              selected={selected}
              expanded={expanded}
              onToggleExpand={onToggleExpand}
              onSelect={onSelect}
            />
          ))}
        </Box>
      )}
    </Box>
  );
}

/**
 * Navegación por módulos con su avance (seleccionados/total, incluida su descendencia). Soporta
 * jerarquías de cualquier profundidad; con módulos planos se ve como una lista. Scroll propio.
 */
export function ModuleNavTree({ modules, selectedKey, selected, onSelect }: ModuleNavTreeProps) {
  const [search, setSearch] = useState('');
  // Desplegados al inicio: la rama del módulo seleccionado.
  const [open, setOpen] = useState<ReadonlySet<string>>(() => {
    const branch = flattenModules(modules).find((entry) => entry.module.key === selectedKey)?.ancestorKeys ?? [];
    return new Set([...branch, ...modules.map((module) => module.key)]);
  });
  const searching = normalizeText(search) !== '';
  const visible = filterTree(modules, search);
  // Al buscar se muestran desplegados los ancestros de cada coincidencia.
  const expanded = (key: string) => searching || open.has(key);
  const toggle = (key: string) =>
    setOpen((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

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
            {visible.map((module) => (
              <NavNode
                key={module.key}
                module={module}
                depth={0}
                selectedKey={selectedKey}
                selected={selected}
                expanded={expanded}
                onToggleExpand={toggle}
                onSelect={onSelect}
              />
            ))}
          </List>
        )}
      </Box>
    </Box>
  );
}
