import type { ReactNode } from 'react';
import type { Permission } from '@shared/lib';
import type {
  NavigationGroup,
  NavigationItem,
  NavigationRootItem,
  NavigationSection,
} from '../types/navigation.types';

type Can = (required?: readonly Permission[]) => boolean;

/** `sort` es estable: sin `order` se conserva el orden del arreglo. */
const byOrder = (a: { order?: number }, b: { order?: number }) => (a.order ?? 0) - (b.order ?? 0);

function getVisibleItems<T extends NavigationItem>(items: readonly T[], can: Can): T[] {
  return items
    .filter((item) => can(item.permissions))
    .map((item) => (item.children ? { ...item, children: getVisibleItems(item.children, can) } : item))
    // Un agrupador cuyos hijos no son visibles tampoco se muestra.
    .filter((item) => item.path || !item.children || item.children.length > 0)
    .sort(byOrder);
}

/** Menú que le corresponde al usuario: filtrado por permisos, ordenado y sin grupos vacíos. */
export function buildNavigation(
  groups: readonly NavigationGroup[],
  items: readonly NavigationRootItem[],
  can: Can,
): NavigationSection[] {
  const visible = getVisibleItems(items, can);
  return [...groups]
    .sort(byOrder)
    .map(({ id, label }) => ({ id, label, items: visible.filter((item) => item.group === id) }))
    .filter((section) => section.items.length > 0);
}

/** Activo en su ruta y en las que cuelgan de ella: `/users` también en `/users/42`. */
export const isPathActive = (path: string | undefined, pathname: string) =>
  path !== undefined && (pathname === path || pathname.startsWith(`${path}/`));

export const hasActiveDescendant = (item: NavigationItem, pathname: string): boolean =>
  (item.children ?? []).some((child) => isPathActive(child.path, pathname) || hasActiveDescendant(child, pathname));

export type NavigationLink = NavigationItem & { path: string };

/** Páginas que se pueden abrir, sin importar su nivel. */
export function getNavigationLinks(items: readonly NavigationItem[]): NavigationLink[] {
  return items.flatMap((item) => {
    if (item.enabled === false) return [];
    const { path } = item;
    return [...(path ? [{ ...item, path }] : []), ...getNavigationLinks(item.children ?? [])];
  });
}

/** Entrada del catálogo de módulos tal como llega del backend (ya filtrada y en orden). */
export interface CatalogEntry {
  id: number;
  parentId: number | null;
  code: string;
  name: string;
  route: string | null;
}

const GENERAL_SECTION_LABEL = 'General';

/**
 * Menú a partir del catálogo: cada módulo padre de primer nivel es una sección con sus hijos;
 * las pantallas únicas seguidas forman una sección "General". Respeta el orden recibido.
 */
export function buildNavigationFromCatalog<E extends CatalogEntry>(
  entries: readonly E[],
  iconFor: (entry: E) => ReactNode,
): NavigationSection[] {
  const childrenOf = (parentId: number): NavigationItem[] =>
    entries.filter((entry) => entry.parentId === parentId).map(toItem);
  const toItem = (entry: E): NavigationItem => {
    const children = entry.route === null ? childrenOf(entry.id) : undefined;
    return {
      id: entry.code,
      label: entry.name,
      icon: iconFor(entry),
      ...(entry.route === null ? {} : { path: entry.route }),
      ...(children ? { children } : {}),
    };
  };

  const sections: NavigationSection[] = [];
  for (const entry of entries.filter((candidate) => candidate.parentId === null)) {
    if (entry.route === null) {
      sections.push({ id: entry.code, label: entry.name, icon: iconFor(entry), items: childrenOf(entry.id) });
      continue;
    }
    const last = sections.at(-1);
    if (last?.id.startsWith('general:')) last.items.push(toItem(entry));
    else sections.push({ id: `general:${entry.code}`, label: GENERAL_SECTION_LABEL, items: [toItem(entry)] });
  }
  return sections.filter((section) => section.items.length > 0);
}
