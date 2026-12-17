import type { AccessSource } from '../constants';
import type { AccessPermission } from '../types';

/** De dónde sale (o por qué falta) un permiso de una persona. */
export function accessSource(permission: AccessPermission): AccessSource {
  if (permission.exception?.effect === 'DENY') return 'denied';
  if (!permission.effective) return 'none';
  if (permission.exception?.effect === 'ALLOW') return 'allowed';
  return permission.grantedByRoles.length > 0 ? 'role' : 'allowed';
}

export interface ModuleGroup<T> {
  moduleId: number;
  moduleName: string;
  moduleCode: string;
  items: T[];
}

/** Agrupa por módulo conservando el orden recibido. */
export function groupByModule<T extends { moduleId: number; moduleName: string; moduleCode: string }>(
  items: readonly T[],
): ModuleGroup<T>[] {
  const groups = new Map<number, ModuleGroup<T>>();
  for (const item of items) {
    const group = groups.get(item.moduleId) ?? {
      moduleId: item.moduleId,
      moduleName: item.moduleName,
      moduleCode: item.moduleCode,
      items: [],
    };
    group.items.push(item);
    groups.set(item.moduleId, group);
  }
  return [...groups.values()];
}

/** "Nuevo usuario" → "nuevo_usuario": sugerencia de acción a partir del nombre. */
export function toAction(name: string): string {
  return name
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^[_0-9]+|_+$/g, '')
    .slice(0, 40)
    .replace(/_+$/, '');
}

/** Conjunto de permisos de un rol después de marcar o desmarcar uno. */
export function toggledSet(current: readonly number[], permissionId: number, checked: boolean): number[] {
  const next = new Set(current);
  if (checked) next.add(permissionId);
  else next.delete(permissionId);
  return [...next];
}
