import { Fragment, useState } from 'react';
import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import Stack from '@mui/material/Stack';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { SearchField } from '../SearchField/SearchField';
import { SelectableItemRow } from './SelectableItemRow';
import { bulkState, matchesItem } from './selection.utils';
import type { ItemFilter, ItemListSlots, SelectionController, SelectionModule, SelectionTerminology } from './types';

export interface ModuleItemsPanelProps extends ItemListSlots {
  module: SelectionModule;
  /** Nombres de los ancestros: se muestran como ruta. */
  path?: readonly string[];
  selection: SelectionController;
  terminology: SelectionTerminology;
  /** En escritorio se muestra el encabezado del módulo; en el acordeón ya está en el resumen. */
  showHeader?: boolean;
}

/**
 * Elementos propios de un módulo: búsqueda, filtro y selección masiva. Filtros y búsqueda trabajan
 * sobre la selección actual y no la modifican.
 */
export function ModuleItemsPanel({
  module,
  path = [],
  selection,
  terminology,
  showHeader = true,
  filters,
  renderItem,
}: ModuleItemsPanelProps) {
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const { selected, readOnly, canChange, canAdd, lockReason, onToggle, onSetMany } = selection;

  const options: readonly ItemFilter[] = [
    { value: 'all', label: 'Todos', matches: () => true },
    ...(filters ?? [
      { value: 'selected', label: terminology.selected, matches: (item) => selected.has(item.id) },
      { value: 'unselected', label: terminology.unselected, matches: (item) => !selected.has(item.id) },
    ]),
  ];
  const active = options.find((option) => option.value === filter) ?? options[0];
  const visible = module.items.filter((item) => (active?.matches(item) ?? true) && matchesItem(item, search));
  // Con filas propias la feature define sus acciones: no hay casillas ni selección masiva.
  const editable = (id: number) => !renderItem && !readOnly && canChange(id);
  const visibleEditable = visible.filter((item) => editable(item.id)).map((item) => item.id);
  const bulk = bulkState(visibleEditable, selected);
  const narrowed = filter !== 'all' || search.trim() !== '';
  const count = module.items.filter((item) => selected.has(item.id)).length;

  return (
    <Stack sx={{ gap: 1.5, minHeight: 0 }}>
      {showHeader && (
        <Box>
          {path.length > 0 && (
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
              {path.join(' › ')}
            </Typography>
          )}
          <Typography variant="subtitle1" component="h3" sx={{ fontWeight: 600 }}>
            {module.name}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }} aria-live="polite">
            {count} de {module.items.length} {terminology.itemPlural} {terminology.selectedAdjective}
          </Typography>
        </Box>
      )}

      <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 1, alignItems: { sm: 'center' } }}>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <SearchField value={search} onChange={setSearch} placeholder={terminology.searchPlaceholder} />
        </Box>
        <ToggleButtonGroup
          size="small"
          exclusive
          value={filter}
          onChange={(_, value: string | null) => value && setFilter(value)}
          aria-label={`Filtrar ${terminology.itemPlural}`}
          sx={{ flexWrap: 'wrap' }}
        >
          {options.map((option) => (
            <ToggleButton key={option.value} value={option.value} sx={{ px: 1.5 }}>
              {option.label}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Stack>

      {!readOnly && visibleEditable.length > 0 && (
        <FormControlLabel
          sx={{ px: 1, mr: 0 }}
          control={
            <Checkbox
              checked={bulk.checked}
              indeterminate={bulk.indeterminate}
              onChange={() =>
                bulk.checked ? onSetMany(visibleEditable, false) : onSetMany(visibleEditable.filter(canAdd), true)
              }
            />
          }
          label={narrowed ? 'Seleccionar todos los visibles' : 'Seleccionar todos'}
        />
      )}

      {visible.length === 0 ? (
        <Typography variant="body2" sx={{ color: 'text.secondary', py: 3, textAlign: 'center' }}>
          {module.items.length === 0
            ? `Este módulo no tiene ${terminology.itemPlural} propios.`
            : 'Ningún resultado coincide con la búsqueda o el filtro.'}
        </Typography>
      ) : (
        <Box
          component="ul"
          aria-label={`${terminology.itemPlural.charAt(0).toUpperCase()}${terminology.itemPlural.slice(1)} de ${module.name}`}
          sx={{ m: 0, p: 0, border: 1, borderColor: 'divider', borderRadius: 1, overflow: 'hidden' }}
        >
          {visible.map((item) => {
            if (renderItem) return <Fragment key={item.id}>{renderItem(item, module)}</Fragment>;
            const changeable = editable(item.id);
            return (
              <SelectableItemRow
                key={item.id}
                item={item}
                context={module.name}
                checked={selected.has(item.id)}
                disabled={!changeable}
                lockReason={readOnly || changeable ? undefined : lockReason?.(item.id)}
                onChange={(checked) => onToggle(item.id, checked)}
              />
            );
          })}
        </Box>
      )}
    </Stack>
  );
}
