import { describe, expect, it } from 'vitest';
import { filterTree, flattenModules, moduleTotals } from '../selection.utils';
import type { SelectionModule } from '../types';

const tree: SelectionModule[] = [
  {
    key: 'conta',
    name: 'Contabilidad',
    code: 'conta',
    items: [{ id: 1, name: 'Ver', code: 'conta.read' }],
    children: [
      {
        key: 'conta.polizas',
        name: 'Pólizas',
        code: 'conta.polizas',
        items: [
          { id: 2, name: 'Ver', code: 'conta.polizas.read' },
          { id: 3, name: 'Crear', code: 'conta.polizas.create' },
        ],
      },
    ],
  },
];

describe('selection utils', () => {
  it('suma los contadores del padre con su descendencia, sin duplicar', () => {
    expect(moduleTotals(tree[0]!, new Set([1, 3]))).toEqual({ selected: 2, total: 3 });
  });

  it('conserva los ancestros cuando la búsqueda coincide con un hijo', () => {
    const result = filterTree(tree, 'polizas');
    expect(result.map((module) => module.key)).toEqual(['conta']);
    expect(result[0]?.children?.map((module) => module.key)).toEqual(['conta.polizas']);
  });

  it('aplana con ruta y profundidad', () => {
    expect(flattenModules(tree).map((entry) => [entry.module.key, entry.path, entry.depth])).toEqual([
      ['conta', [], 0],
      ['conta.polizas', ['Contabilidad'], 1],
    ]);
  });
});
