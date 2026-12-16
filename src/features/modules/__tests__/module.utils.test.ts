import { describe, expect, it } from 'vitest';
import { kindOf } from '../constants';
import { moduleSchema, moduleFormDefaults } from '../schemas/module.schema';
import { isInside, previewRoute, toSlug } from '../utils/module.utils';

describe('toSlug', () => {
  it('sugiere una ruta válida a partir del nombre', () => {
    expect(toSlug('Configuración de Roles')).toBe('configuracion-de-roles');
    expect(toSlug('  Año fiscal 2026 / Cierre  ')).toBe('ano-fiscal-2026-cierre');
    expect(toSlug('¡¡!!')).toBe('');
  });
});

describe('previewRoute', () => {
  it('une la ruta del padre con la del módulo, como el backend', () => {
    expect(previewRoute({ code: 'configuracion' }, 'roles')).toBe('/configuracion/roles');
    expect(previewRoute(undefined, 'reportes')).toBe('/reportes');
    expect(previewRoute({ code: 'a.b' }, '')).toBe('/a/b/…');
  });
});

describe('isInside', () => {
  it('reconoce al propio módulo y sus descendientes, no a sus vecinos', () => {
    expect(isInside({ code: 'admin' }, { code: 'admin' })).toBe(true);
    expect(isInside({ code: 'admin.sub' }, { code: 'admin' })).toBe(true);
    expect(isInside({ code: 'administracion' }, { code: 'admin' })).toBe(false);
  });
});

describe('kindOf', () => {
  it('distingue padre, único e hijo', () => {
    expect(kindOf({ type: 'GROUP', parentId: null })).toBe('parent');
    expect(kindOf({ type: 'PAGE', parentId: null })).toBe('single');
    expect(kindOf({ type: 'PAGE', parentId: 'x' })).toBe('child');
  });
});

describe('moduleSchema', () => {
  const valid = { ...moduleFormDefaults, name: 'Roles', slug: 'roles' };

  it('acepta un módulo válido', () => {
    expect(moduleSchema.safeParse({ ...valid, icon: 'Badge', sortOrder: '20' }).success).toBe(true);
  });

  it('rechaza rutas con espacios, mayúsculas o barras, iconos desconocidos y órdenes no numéricos', () => {
    for (const slug of ['Roles', 'mis roles', '../roles', 'roles/', '-roles']) {
      expect(moduleSchema.safeParse({ ...valid, slug }).success, slug).toBe(false);
    }
    expect(moduleSchema.safeParse({ ...valid, icon: 'Skull' }).success).toBe(false);
    expect(moduleSchema.safeParse({ ...valid, sortOrder: 'primero' }).success).toBe(false);
  });
});
