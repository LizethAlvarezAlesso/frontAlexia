import { normalizeText } from '@shared/lib';
import type { AssignmentFilter, SelectableItem, SelectionModule } from './types';

/** Busca por nombre, código y descripción, sin distinguir mayúsculas ni acentos. */
export function matchesItem(item: SelectableItem, term: string): boolean {
  const needle = normalizeText(term);
  return !needle || normalizeText(`${item.name} ${item.code} ${item.description ?? ''}`).includes(needle);
}

export function filterItems<T extends SelectableItem>(
  items: readonly T[],
  selected: ReadonlySet<number>,
  filter: AssignmentFilter,
  term: string,
): T[] {
  return items.filter(
    (item) => (filter === 'all' || (filter === 'selected') === selected.has(item.id)) && matchesItem(item, term),
  );
}

/** Estado de la casilla «Seleccionar todos» sobre los elementos editables visibles. */
export function bulkState(editableIds: readonly number[], selected: ReadonlySet<number>) {
  const count = editableIds.filter((id) => selected.has(id)).length;
  return {
    checked: editableIds.length > 0 && count === editableIds.length,
    indeterminate: count > 0 && count < editableIds.length,
  };
}

export const moduleMatches = (module: SelectionModule, term: string) => {
  const needle = normalizeText(term);
  return !needle || normalizeText(`${module.name} ${module.code}`).includes(needle);
};

/** Elementos del módulo y de toda su descendencia (cada elemento pertenece a un solo módulo). */
export function moduleTotals(module: SelectionModule, selected: ReadonlySet<number>): { selected: number; total: number } {
  let count = module.items.filter((item) => selected.has(item.id)).length;
  let total = module.items.length;
  for (const child of module.children ?? []) {
    const totals = moduleTotals(child, selected);
    count += totals.selected;
    total += totals.total;
  }
  return { selected: count, total };
}

export interface FlatModule<T extends SelectableItem = SelectableItem> {
  module: SelectionModule<T>;
  /** Nombres de los ancestros, de la raíz al padre. */
  path: string[];
  /** Claves de los ancestros, de la raíz al padre. */
  ancestorKeys: string[];
  depth: number;
}

/** Recorre el árbol en orden (padre antes que hijos). */
export function flattenModules<T extends SelectableItem>(
  modules: readonly SelectionModule<T>[],
  path: string[] = [],
  ancestorKeys: string[] = [],
): FlatModule<T>[] {
  return modules.flatMap((module) => [
    { module, path, ancestorKeys, depth: path.length },
    ...flattenModules(module.children ?? [], [...path, module.name], [...ancestorKeys, module.key]),
  ]);
}

/** Árbol con solo las ramas que coinciden (se conservan los ancestros de cada coincidencia). */
export function filterTree<T extends SelectableItem>(modules: readonly SelectionModule<T>[], term: string): SelectionModule<T>[] {
  if (!normalizeText(term)) return [...modules];
  return modules.flatMap((module) => {
    if (moduleMatches(module, term)) return [module];
    const children = filterTree(module.children ?? [], term);
    return children.length > 0 ? [{ ...module, children }] : [];
  });
}
