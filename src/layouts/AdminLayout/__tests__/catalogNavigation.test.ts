import { describe, expect, it } from 'vitest';
import { buildNavigationFromCatalog, type CatalogEntry } from '../utils/navigation.utils';

const entry = (code: string, route: string | null, parentId: string | null = null): CatalogEntry => ({
  id: code,
  parentId,
  code,
  name: code.toUpperCase(),
  route,
});

describe('buildNavigationFromCatalog', () => {
  it('convierte padres en secciones y agrupa las pantallas únicas en "General"', () => {
    const sections = buildNavigationFromCatalog(
      [
        entry('dashboard', '/dashboard'),
        entry('reportes', '/reportes'),
        entry('configuracion', null),
        entry('configuracion.roles', '/configuracion/roles', 'configuracion'),
        entry('configuracion.avanzado', null, 'configuracion'),
        entry('configuracion.avanzado.logs', '/configuracion/avanzado/logs', 'configuracion.avanzado'),
        entry('ayuda', '/ayuda'),
      ],
      () => null,
    );

    expect(sections.map(({ label, items }) => [label, items.map((item) => item.id)])).toEqual([
      ['General', ['dashboard', 'reportes']],
      ['CONFIGURACION', ['configuracion.roles', 'configuracion.avanzado']],
      ['General', ['ayuda']],
    ]);
    expect(new Set(sections.map((section) => section.id)).size).toBe(3);
    expect(sections[1]?.items[1]).toMatchObject({
      label: 'CONFIGURACION.AVANZADO',
      children: [{ id: 'configuracion.avanzado.logs', path: '/configuracion/avanzado/logs' }],
    });
    expect(sections[1]?.items[1]).not.toHaveProperty('path');
  });

  it('omite padres sin contenido', () => {
    expect(buildNavigationFromCatalog([entry('vacio', null)], () => null)).toEqual([]);
  });
});
