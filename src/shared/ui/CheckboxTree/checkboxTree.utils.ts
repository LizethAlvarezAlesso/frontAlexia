import type { ReactNode } from 'react';

/** Nodo del árbol. Las ramas tienen `children`; las hojas, `value`. */
export interface CheckboxTreeNode {
  /** Único en todo el árbol. */
  id: string;
  label: string;
  /** Texto secundario (p. ej., un código). También cuenta para la búsqueda. */
  secondaryLabel?: string;
  /** Solo en hojas: el valor que se marca. */
  value?: number;
  children?: CheckboxTreeNode[];
  /** La hoja no se puede marcar ni desmarcar (ni con la selección masiva). */
  disabled?: boolean;
  /** Explicación breve: por qué está deshabilitada o qué significa. */
  hint?: string;
  /** Contenido junto a la etiqueta: chips de estado, acciones. */
  adornment?: ReactNode;
}

export interface CheckboxTreeLeaf {
  value: number;
  disabled: boolean;
}

/** Minúsculas y sin acentos, para buscar "facturacion" y encontrar "Facturación". */
export const normalizeSearchText = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase('es');

export function collectLeaves(nodes: readonly CheckboxTreeNode[]): CheckboxTreeLeaf[] {
  return nodes.flatMap((node) =>
    node.children !== undefined
      ? collectLeaves(node.children)
      : node.value !== undefined
        ? [{ value: node.value, disabled: node.disabled === true }]
        : [],
  );
}

export function collectBranchIds(nodes: readonly CheckboxTreeNode[]): string[] {
  return nodes.flatMap((node) => (node.children !== undefined ? [node.id, ...collectBranchIds(node.children)] : []));
}

/**
 * Deja las hojas que coinciden y las ramas que las contienen. Si una rama coincide por su
 * nombre, se conserva completa. Las ramas que quedan vacías desaparecen.
 */
export function filterTree(nodes: readonly CheckboxTreeNode[], search: string): CheckboxTreeNode[] {
  const term = normalizeSearchText(search.trim());
  if (term === '') return [...nodes];
  const matches = (node: CheckboxTreeNode) =>
    normalizeSearchText(`${node.label} ${node.secondaryLabel ?? ''}`).includes(term);
  return nodes.flatMap((node): CheckboxTreeNode[] => {
    if (node.children === undefined) return matches(node) ? [node] : [];
    if (matches(node)) return [node];
    const children = filterTree(node.children, search);
    return children.length > 0 ? [{ ...node, children }] : [];
  });
}
