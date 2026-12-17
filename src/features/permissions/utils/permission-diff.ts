import { normalizeText } from '@shared/lib';
import type { PermissionItem } from '../types';

/** Cambios de un rol: lo que se agrega y lo que se retira respecto a lo guardado. */
export interface PermissionDiff {
  added: number[];
  removed: number[];
  total: number;
}

export function diffPermissionSets(original: ReadonlySet<number>, selected: ReadonlySet<number>): PermissionDiff {
  const added = [...selected].filter((id) => !original.has(id));
  const removed = [...original].filter((id) => !selected.has(id));
  return { added, removed, total: added.length + removed.length };
}

export const sameIdSet = (a: ReadonlySet<number>, b: ReadonlySet<number>) =>
  a.size === b.size && [...a].every((id) => b.has(id));

export type AssignmentFilter = 'all' | 'assigned' | 'unassigned';

/** Busca por nombre, código y descripción, sin distinguir mayúsculas ni acentos. */
export function matchesPermission(permission: PermissionItem, term: string): boolean {
  const needle = normalizeText(term.trim());
  if (!needle) return true;
  return normalizeText(`${permission.name} ${permission.code} ${permission.description ?? ''}`).includes(needle);
}

export function filterPermissions(
  permissions: readonly PermissionItem[],
  selected: ReadonlySet<number>,
  filter: AssignmentFilter,
  term: string,
): PermissionItem[] {
  return permissions.filter(
    (permission) =>
      (filter === 'all' || (filter === 'assigned') === selected.has(permission.id)) && matchesPermission(permission, term),
  );
}

/**
 * Se puede marcar o desmarcar si quien edita puede concederlo, o si el rol ya lo tenía (quitarlo, o
 * volver a ponerlo, no concede nada nuevo). El backend aplica la misma regla.
 */
export const isEditablePermission = (
  id: number,
  grantable: ReadonlySet<number>,
  original: ReadonlySet<number>,
  selected: ReadonlySet<number>,
) => grantable.has(id) || original.has(id) || selected.has(id);

/** Estado de la casilla «Seleccionar todos» sobre los permisos editables visibles. */
export function bulkState(editableIds: readonly number[], selected: ReadonlySet<number>) {
  const count = editableIds.filter((id) => selected.has(id)).length;
  return {
    checked: editableIds.length > 0 && count === editableIds.length,
    indeterminate: count > 0 && count < editableIds.length,
  };
}
