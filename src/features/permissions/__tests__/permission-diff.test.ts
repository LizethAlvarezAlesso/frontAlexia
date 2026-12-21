import { describe, expect, it } from 'vitest';
import { diffIdSets } from '@shared/lib';
import { bulkState } from '@shared/ui';
import { isEditablePermission } from '../utils/permission-diff';

describe('diffIdSets', () => {
  it('separa agregados y retirados; sin cambios es cero', () => {
    expect(diffIdSets(new Set([1, 2]), new Set([2, 3]))).toEqual({ added: [3], removed: [1], total: 2 });
    expect(diffIdSets(new Set([1, 2]), new Set([2, 1])).total).toBe(0);
  });
});

describe('isEditablePermission', () => {
  it('solo se agrega lo que se puede conceder; lo que el rol ya tenía siempre se puede quitar', () => {
    const grantable = new Set([1]);
    const original = new Set([2]);
    expect(isEditablePermission(1, grantable, original, new Set())).toBe(true);
    expect(isEditablePermission(2, grantable, original, new Set())).toBe(true);
    expect(isEditablePermission(3, grantable, original, new Set())).toBe(false);
  });
});

describe('bulkState', () => {
  it('marca, desmarca o deja indeterminado', () => {
    expect(bulkState([1, 2], new Set([1, 2]))).toEqual({ checked: true, indeterminate: false });
    expect(bulkState([1, 2], new Set([1]))).toEqual({ checked: false, indeterminate: true });
    expect(bulkState([1, 2], new Set())).toEqual({ checked: false, indeterminate: false });
    expect(bulkState([], new Set())).toEqual({ checked: false, indeterminate: false });
  });
});
