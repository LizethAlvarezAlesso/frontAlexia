import { useState } from 'react';
import { diffPermissionSets, sameIdSet } from '../utils/permission-diff';

/** Borrador de un rol: lo guardado cuando empezó la edición y lo marcado ahora. */
interface RolePermissionDraft {
  roleId: number;
  originalIds: ReadonlySet<number>;
  selectedIds: ReadonlySet<number>;
}

/**
 * Edición local de los permisos de un rol. No toca los datos de React Query: el borrador se
 * compara con lo que dice el servidor. Si el servidor cambia mientras hay cambios sin guardar, no
 * se pisan: se avisa (`conflict`). Sin cambios, siempre se muestra lo del servidor.
 */
export function useRolePermissionDraft(roleId: number | null, server: ReadonlySet<number> | undefined) {
  const [draft, setDraft] = useState<RolePermissionDraft | null>(null);

  const own = draft !== null && draft.roleId === roleId ? draft : null;
  const ownDiff = own ? diffPermissionSets(own.originalIds, own.selectedIds) : null;
  // Un borrador que volvió a su estado original deja de serlo.
  const active = own && ownDiff && ownDiff.total > 0 ? own : null;
  const empty: ReadonlySet<number> = new Set();
  const original = active?.originalIds ?? server ?? empty;
  const selected = active?.selectedIds ?? server ?? empty;
  const diff = ownDiff && active ? ownDiff : { added: [], removed: [], total: 0 };
  const conflict = active !== null && server !== undefined && !sameIdSet(active.originalIds, server);

  const change = (ids: readonly number[], checked: boolean) => {
    if (roleId === null || server === undefined) return;
    setDraft((previous) => {
      const base =
        previous && previous.roleId === roleId && !sameIdSet(previous.originalIds, previous.selectedIds)
          ? previous
          : { roleId, originalIds: server, selectedIds: server };
      const next = new Set(base.selectedIds);
      for (const id of ids) {
        if (checked) next.add(id);
        else next.delete(id);
      }
      return { ...base, selectedIds: next };
    });
  };

  return {
    original,
    selected,
    diff,
    dirty: diff.total > 0,
    /** El rol cambió en el servidor después de empezar a editarlo. */
    conflict,
    toggle: (id: number, checked: boolean) => change([id], checked),
    /** Tras un conflicto: aplica los mismos cambios sobre lo que hay ahora en el servidor. */
    rebase: () => {
      if (!active || roleId === null || server === undefined) return;
      const next = new Set(server);
      for (const id of diff.added) next.add(id);
      for (const id of diff.removed) next.delete(id);
      setDraft({ roleId, originalIds: server, selectedIds: next });
    },
    setMany: change,
    discard: () => setDraft(null),
  };
}
