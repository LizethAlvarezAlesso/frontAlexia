import type { ReactNode } from 'react';
import type { CheckboxTreeNode } from '@shared/ui';
import type { CatalogPermission } from '../types';

export interface PermissionLeafOptions {
  /** La hoja no se puede cambiar (p. ej., fuera del catálogo o sin capacidad). */
  disabled?: (permission: CatalogPermission) => boolean;
  hint?: (permission: CatalogPermission) => string | undefined;
  adornment?: (permission: CatalogPermission) => ReactNode;
}

interface Branch {
  node: CheckboxTreeNode & { children: CheckboxTreeNode[] };
  branches: Map<string, Branch>;
}

/**
 * Arma la jerarquía real de módulos (`modulePath`, de la raíz al módulo) con los permisos como
 * hojas. Soporta cualquier profundidad y conserva el orden en que llegan (el del backend).
 */
export function buildPermissionTree(
  permissions: readonly CatalogPermission[],
  options: PermissionLeafOptions = {},
): CheckboxTreeNode[] {
  const roots = new Map<string, Branch>();
  const top: CheckboxTreeNode[] = [];

  for (const permission of permissions) {
    const path = permission.modulePath.length > 0
      ? permission.modulePath
      : [{ code: permission.moduleCode, name: permission.moduleName }];
    let level = roots;
    let siblings = top;
    let branch: Branch | undefined;
    for (const module of path) {
      branch = level.get(module.code);
      if (branch === undefined) {
        branch = {
          node: { id: `module:${module.code}`, label: module.name, secondaryLabel: module.code, children: [] },
          branches: new Map(),
        };
        level.set(module.code, branch);
        siblings.push(branch.node);
      }
      level = branch.branches;
      siblings = branch.node.children;
    }
    siblings.push({
      id: `permission:${permission.id}`,
      value: permission.id,
      label: permission.name,
      secondaryLabel: permission.code,
      disabled: options.disabled?.(permission),
      hint: options.hint?.(permission),
      adornment: options.adornment?.(permission),
    });
  }
  return top;
}
