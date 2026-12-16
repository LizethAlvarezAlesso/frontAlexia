import { describe, expect, it } from 'vitest';
import { hasPermissions, type Permission } from '@shared/lib';
import { navigationGroups, navigationItems } from '../config/navigation.config';
import type { NavigationRootItem } from '../types/navigation.types';
import { buildNavigation, getNavigationLinks, hasActiveDescendant, isPathActive } from '../utils/navigation.utils';

const groups = [
  { id: 'b', label: 'B', order: 2 },
  { id: 'a', label: 'A', order: 1 },
];
const root = (item: Partial<NavigationRootItem> & { id: string }): NavigationRootItem => ({
  label: item.id,
  icon: null,
  group: 'a',
  ...item,
});
const canWith =
  (...granted: Permission[]) =>
  (required?: readonly Permission[]) =>
    hasPermissions(granted, required);

describe('buildNavigation', () => {
  it('filtra por permisos, ordena y omite los grupos vacíos', () => {
    const items = [
      root({ id: 'dos', path: '/2', order: 2 }),
      root({ id: 'uno', path: '/1', order: 1 }),
      root({ id: 'secreto', path: '/s', group: 'b', permissions: ['secret:read'] }),
    ];
    expect(buildNavigation(groups, items, canWith()).map(({ id, items: i }) => [id, i.map((x) => x.id)])).toEqual([
      ['a', ['uno', 'dos']],
    ]);
    expect(buildNavigation(groups, items, canWith('secret:read')).map(({ id }) => id)).toEqual(['a', 'b']);
  });

  it('oculta un agrupador cuando ninguno de sus hijos es visible', () => {
    const items = [
      root({ id: 'padre', children: [{ id: 'hijo', label: 'hijo', icon: null, path: '/h', permissions: ['x:read'] }] }),
    ];
    expect(buildNavigation(groups, items, canWith())).toEqual([]);
    expect(buildNavigation(groups, items, canWith('x:read'))[0].items[0].children).toHaveLength(1);
  });
});

describe('rutas activas', () => {
  it('incluye las rutas hijas, pero no las que solo comparten prefijo', () => {
    expect(isPathActive('/users', '/users')).toBe(true);
    expect(isPathActive('/users', '/users/42')).toBe(true);
    expect(isPathActive('/users', '/users-old')).toBe(false);
  });

  it('busca el elemento activo en cualquier nivel', () => {
    const item = root({
      id: 'n1',
      children: [{ id: 'n2', label: '', icon: null, children: [{ id: 'n3', label: '', icon: null, path: '/deep' }] }],
    });
    expect(hasActiveDescendant(item, '/deep')).toBe(true);
    expect(hasActiveDescendant(item, '/otro')).toBe(false);
  });
});

describe('configuración del menú', () => {
  it('no repite identificadores y todo módulo habilitado tiene destino', () => {
    const ids = navigationItems.map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const item of navigationItems) expect(item.enabled === false || Boolean(item.path || item.children)).toBe(true);
    expect(navigationGroups.length).toBeGreaterThan(0);
  });

  it('el buscador no recibe los módulos deshabilitados', () => {
    expect(getNavigationLinks(navigationItems).map(({ id }) => id)).toEqual(['home', 'applications', 'clients', 'users']);
  });
});
