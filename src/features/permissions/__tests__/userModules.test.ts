import { describe, expect, it } from 'vitest';
import type { NavigationEntry } from '@features/modules';
import type { AccessPermission } from '../types';
import { toUserModules } from '../utils/userModules.utils';

const permission = (id: number, moduleCode: string, moduleName: string): AccessPermission => ({
  id,
  code: `${moduleCode}.p${id}`,
  name: `P${id}`,
  action: `p${id}`,
  moduleId: id,
  moduleCode,
  moduleName,
  grantedByRoles: [],
  exception: null,
  effective: false,
  grantable: true,
});
const entry = (id: number, code: string, parentId: number | null): NavigationEntry => ({
  id,
  parentId,
  code,
  name: code,
  type: 'PAGE',
  route: null,
  icon: null,
});

describe('toUserModules', () => {
  it('arma la jerarquía con el menú y deja en la raíz lo que el menú no conoce', () => {
    const navigation = [entry(1, 'admin', null), entry(2, 'admin.users', 1)];
    const modules = toUserModules(
      [permission(10, 'admin.users', 'Usuarios'), permission(11, 'admin.users', 'Usuarios'), permission(12, 'otro', 'Otro')],
      navigation,
      () => null,
    );
    expect(modules.map((module) => module.key)).toEqual(['admin', 'otro']);
    expect(modules[0]?.items).toEqual([]);
    expect(modules[0]?.children?.[0]?.items.map((item) => item.id)).toEqual([10, 11]);
  });

  it('no se cicla con un menú inconsistente', () => {
    const navigation = [entry(1, 'a', 2), entry(2, 'b', 1)];
    expect(() => toUserModules([permission(1, 'a', 'A')], navigation, () => null)).not.toThrow();
  });
});
