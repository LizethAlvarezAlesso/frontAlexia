import { ROLE_CODE_MAX_LENGTH } from '../constants';
import type { PermissionOption } from '../types';

/** "Mesa de ayuda N1" → "mesa_de_ayuda_n1": sugerencia de código a partir del nombre. */
export function toRoleCode(name: string): string {
  return name
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^[_0-9]+|_+$/g, '')
    .slice(0, ROLE_CODE_MAX_LENGTH)
    .replace(/_+$/, '');
}

export interface PermissionGroup {
  moduleId: number;
  moduleName: string;
  moduleCode: string;
  permissions: PermissionOption[];
}

/** Agrupa el catálogo por módulo, en el orden recibido. */
export function groupByModule(options: readonly PermissionOption[]): PermissionGroup[] {
  const groups = new Map<number, PermissionGroup>();
  for (const option of options) {
    const group = groups.get(option.moduleId) ?? {
      moduleId: option.moduleId,
      moduleName: option.moduleName,
      moduleCode: option.moduleCode,
      permissions: [],
    };
    group.permissions.push(option);
    groups.set(option.moduleId, group);
  }
  return [...groups.values()];
}
