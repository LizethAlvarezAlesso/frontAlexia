import { describe, expect, it } from 'vitest';
import { roleSchema, roleFormDefaults } from '../schemas/role.schema';
import type { PermissionOption } from '../types';
import { groupByModule, toRoleCode } from '../utils/role.utils';

const MODULE_IDS: Record<string, number> = { a: 1, b: 2 };
let nextId = 1;
const option = (moduleCode: string, action: string): PermissionOption => ({
  id: nextId++,
  code: `${moduleCode}.${action}`,
  name: action,
  action,
  moduleId: MODULE_IDS[moduleCode] ?? 0,
  moduleCode,
  moduleName: moduleCode.toUpperCase(),
  grantable: true,
});

describe('toRoleCode', () => {
  it('sugiere un código válido a partir del nombre', () => {
    expect(toRoleCode('Mesa de Ayuda N1')).toBe('mesa_de_ayuda_n1');
    expect(toRoleCode('  Área contable ')).toBe('area_contable');
    expect(toRoleCode('2026 Auditores')).toBe('auditores');
  });
});

describe('groupByModule', () => {
  it('agrupa por módulo conservando el orden', () => {
    const groups = groupByModule([option('a', 'read'), option('b', 'read'), option('a', 'manage')]);
    expect(groups.map((g) => [g.moduleName, g.permissions.map((p) => p.action)])).toEqual([
      ['A', ['read', 'manage']],
      ['B', ['read']],
    ]);
  });
});

describe('roleSchema', () => {
  const valid = { ...roleFormDefaults, name: 'Soporte', code: 'soporte' };
  it('acepta un rol válido y rechaza códigos con mayúsculas, espacios o guiones', () => {
    expect(roleSchema.safeParse(valid).success).toBe(true);
    for (const code of ['Soporte', 'mesa ayuda', 'mesa-ayuda', '_soporte', 's']) {
      expect(roleSchema.safeParse({ ...valid, code }).success, code).toBe(false);
    }
  });
});
