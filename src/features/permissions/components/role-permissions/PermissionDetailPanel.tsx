import { useState } from 'react';
import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import Stack from '@mui/material/Stack';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { SearchField } from '@shared/ui';
import type { PermissionItem } from '../../types';
import type { ModuleGroup } from '../../utils/permission.utils';
import {
  bulkState,
  filterPermissions,
  isEditablePermission,
  type AssignmentFilter,
} from '../../utils/permission-diff';
import { PermissionRow } from './PermissionRow';

export interface PermissionSelection {
  selected: ReadonlySet<number>;
  original: ReadonlySet<number>;
  grantable: ReadonlySet<number>;
  /** Rol de la plataforma o sin permiso para editar: todo es de solo lectura. */
  readOnly: boolean;
  onToggle: (id: number, checked: boolean) => void;
  onSetMany: (ids: readonly number[], checked: boolean) => void;
}

interface PermissionDetailPanelProps extends PermissionSelection {
  module: ModuleGroup<PermissionItem>;
  /** En escritorio se muestra el encabezado del módulo; en el acordeón ya está en el resumen. */
  showHeader?: boolean;
}

const FILTERS: { value: AssignmentFilter; label: string }[] = [
  { value: 'all', label: 'Todos' },
  { value: 'assigned', label: 'Asignados' },
  { value: 'unassigned', label: 'Sin asignar' },
];

/**
 * Permisos de un módulo: búsqueda, filtro por asignación y selección masiva. Filtros y búsqueda
 * trabajan sobre el borrador y no lo modifican.
 */
export function PermissionDetailPanel({
  module,
  selected,
  original,
  grantable,
  readOnly,
  onToggle,
  onSetMany,
  showHeader = true,
}: PermissionDetailPanelProps) {
  const [filter, setFilter] = useState<AssignmentFilter>('all');
  const [search, setSearch] = useState('');

  const visible = filterPermissions(module.items, selected, filter, search);
  const editable = (id: number) => !readOnly && isEditablePermission(id, grantable, original, selected);
  const visibleEditable = visible.filter((permission) => editable(permission.id)).map((permission) => permission.id);
  const bulk = bulkState(visibleEditable, selected);
  const narrowed = filter !== 'all' || search.trim() !== '';
  const assigned = module.items.filter((permission) => selected.has(permission.id)).length;

  // Seleccionar solo agrega lo que se puede conceder; quitar aplica a todo lo editable visible.
  const selectAll = () =>
    onSetMany(
      visibleEditable.filter((id) => grantable.has(id) || original.has(id)),
      true,
    );

  return (
    <Stack sx={{ gap: 1.5, minHeight: 0 }}>
      {showHeader && (
        <Box>
          <Typography variant="subtitle1" component="h3" sx={{ fontWeight: 600 }}>
            {module.moduleName}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }} aria-live="polite">
            {assigned} de {module.items.length} permisos asignados
          </Typography>
        </Box>
      )}

      <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 1, alignItems: { sm: 'center' } }}>
        <Box sx={{ flex: 1 }}>
          <SearchField value={search} onChange={setSearch} placeholder="Buscar permiso" />
        </Box>
        <ToggleButtonGroup
          size="small"
          exclusive
          value={filter}
          onChange={(_, value: AssignmentFilter | null) => value && setFilter(value)}
          aria-label="Filtrar permisos por asignación"
        >
          {FILTERS.map((option) => (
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
              onChange={() => (bulk.checked ? onSetMany(visibleEditable, false) : selectAll())}
            />
          }
          label={narrowed ? 'Seleccionar todos los visibles' : 'Seleccionar todos'}
        />
      )}

      {visible.length === 0 ? (
        <Typography variant="body2" sx={{ color: 'text.secondary', py: 3, textAlign: 'center' }}>
          {module.items.length === 0 ? 'Este módulo no tiene permisos.' : 'Ningún permiso coincide con la búsqueda o el filtro.'}
        </Typography>
      ) : (
        <Box
          component="ul"
          aria-label={`Permisos de ${module.moduleName}`}
          sx={{ m: 0, p: 0, border: 1, borderColor: 'divider', borderRadius: 1, overflow: 'hidden' }}
        >
          {visible.map((permission) => {
            const canChange = editable(permission.id);
            return (
              <PermissionRow
                key={permission.id}
                permission={permission}
                checked={selected.has(permission.id)}
                disabled={!canChange}
                lockReason={
                  readOnly || canChange ? undefined : 'No puedes concederlo: tú no tienes este permiso.'
                }
                onChange={(checked) => onToggle(permission.id, checked)}
              />
            );
          })}
        </Box>
      )}
    </Stack>
  );
}
