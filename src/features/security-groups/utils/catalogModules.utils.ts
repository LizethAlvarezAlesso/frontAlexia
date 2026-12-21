import type { ReactNode } from 'react';
import type { SelectionModule } from '@shared/ui';
import type { CatalogPermission } from '../types';

/**
 * Arma la jerarquía real de módulos (`modulePath`, de la raíz al módulo) con los permisos como
 * elementos del módulo al que pertenecen. Conserva el orden del backend; cualquier profundidad.
 */
export function toSelectionModules(
  permissions: readonly CatalogPermission[],
  iconFor: (moduleCode: string) => ReactNode,
): SelectionModule[] {
  const roots: SelectionModule[] = [];
  const nodes = new Map<string, SelectionModule>();

  for (const permission of permissions) {
    const path =
      permission.modulePath.length > 0 ? permission.modulePath : [{ code: permission.moduleCode, name: permission.moduleName }];
    let siblings = roots;
    let node: SelectionModule | undefined;
    for (const module of path) {
      node = nodes.get(module.code);
      if (node === undefined) {
        node = { key: module.code, name: module.name, code: module.code, icon: iconFor(module.code), items: [], children: [] };
        nodes.set(module.code, node);
        siblings.push(node);
      }
      node.children ??= [];
      siblings = node.children;
    }
    node?.items.push({ id: permission.id, name: permission.name, code: permission.code });
  }
  return roots;
}
