import { describe, expect, it } from 'vitest';
import { exceptionSchema, permissionFormDefaults, permissionSchema } from '../schemas/permission.schema';
import type { AccessPermission } from '../types';
import { accessSource, toAction, toggledSet } from '../utils/permission.utils';

const permission = (overrides: Partial<AccessPermission>): AccessPermission => ({
  id: 1,
  code: 'admin.users.create',
  name: 'Crear',
  action: 'create',
  moduleId: 1,
  moduleCode: 'admin.users',
  moduleName: 'Usuarios',
  grantedByRoles: [],
  exception: null,
  effective: false,
  grantable: true,
  ...overrides,
});
const exception = (effect: 'ALLOW' | 'DENY') => ({ effect, reason: 'x', validFrom: '', validUntil: null });

describe('accessSource', () => {
  it('explica de dónde viene cada permiso', () => {
    expect(accessSource(permission({ effective: true, grantedByRoles: ['Consulta'] }))).toBe('role');
    expect(accessSource(permission({ effective: true, exception: exception('ALLOW') }))).toBe('allowed');
    expect(accessSource(permission({ grantedByRoles: ['Consulta'], exception: exception('DENY') }))).toBe('denied');
    expect(accessSource(permission({}))).toBe('none');
  });
});

describe('toAction', () => {
  it('sugiere la acción a partir del nombre', () => {
    expect(toAction('Nuevo usuario')).toBe('nuevo_usuario');
    expect(toAction('Editar Usuario')).toBe('editar_usuario');
    expect(toAction(' Exportación ')).toBe('exportacion');
  });
});

describe('toggledSet', () => {
  it('agrega o quita un permiso sin duplicados', () => {
    expect(toggledSet([1], 2, true)).toEqual([1, 2]);
    expect(toggledSet([1, 2], 1, false)).toEqual([2]);
    expect(toggledSet([1], 1, true)).toEqual([1]);
  });
});

describe('esquemas', () => {
  const valid = { ...permissionFormDefaults, moduleId: 'm', name: 'Nuevo usuario', action: 'nuevo_usuario' };
  it('valida la acción del permiso', () => {
    expect(permissionSchema.safeParse(valid).success).toBe(true);
    for (const action of ['access', 'Nuevo-Usuario', 'n', '1x']) {
      expect(permissionSchema.safeParse({ ...valid, action }).success, action).toBe(false);
    }
  });
  it('exige motivo y una fecha futura en las excepciones', () => {
    expect(exceptionSchema.safeParse({ effect: 'DENY', reason: 'Baja temporal', validUntil: '' }).success).toBe(true);
    expect(exceptionSchema.safeParse({ effect: 'DENY', reason: 'x', validUntil: '' }).success).toBe(false);
    expect(exceptionSchema.safeParse({ effect: 'ALLOW', reason: 'Cierre', validUntil: '2000-01-01' }).success).toBe(false);
  });
});
