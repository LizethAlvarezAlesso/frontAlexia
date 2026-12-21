import type { ReactNode } from 'react';
import type { NavigationEntry } from '@features/modules';
import type { SelectionModule } from '@shared/ui';
import type { AccessPermission } from '../types';

/**
 * Arma la jerarquía de módulos de los permisos de una persona. El acceso por persona solo trae el
 * módulo de cada permiso; los padres salen del menú (`parentId`). Un módulo que no está en el menú
 * se muestra en la raíz. Cada permiso pertenece a un solo módulo: los contadores no se duplican.
 */
export function toUserModules(
  permissions: readonly AccessPermission[],
  navigation: readonly NavigationEntry[],
  iconFor: (moduleCode: string) => ReactNode,
): SelectionModule[] {
  const byCode = new Map(navigation.map((entry) => [entry.code, entry]));
  const byId = new Map(navigation.map((entry) => [entry.id, entry]));
  const roots: SelectionModule[] = [];
  const nodes = new Map<string, SelectionModule>();

  const nodeFor = (code: string, name: string): SelectionModule => {
    const existing = nodes.get(code);
    if (existing) return existing;
    const node: SelectionModule = { key: code, name, code, icon: iconFor(code), items: [], children: [] };
    nodes.set(code, node);
    const entry = byCode.get(code);
    const parent = entry?.parentId != null ? byId.get(entry.parentId) : undefined;
    // El nodo ya está registrado antes de subir: un menú inconsistente (ciclo) no se repite.
    if (parent && parent.code !== code) nodeFor(parent.code, parent.name).children?.push(node);
    else roots.push(node);
    return node;
  };

  for (const permission of permissions) {
    nodeFor(permission.moduleCode, permission.moduleName).items.push({
      id: permission.id,
      name: permission.name,
      code: permission.code,
    });
  }
  return roots;
}
