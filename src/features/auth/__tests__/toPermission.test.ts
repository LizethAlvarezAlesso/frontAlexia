import { describe, expect, it } from 'vitest';
import { toPermission } from '../api/auth.http';

describe('toPermission', () => {
  it('traduce los códigos del backend al formato recurso:acción', () => {
    expect(toPermission('admin.users.read')).toBe('users:read');
    expect(toPermission('admin.users.revoke_sessions')).toBe('users:revoke_sessions');
    expect(toPermission('dashboard.access')).toBe('dashboard:access');
    expect(toPermission('ventas.reportes.read')).toBe('ventas.reportes:read');
  });

  it('descarta códigos sin acción', () => {
    expect(toPermission('admin')).toBeNull();
    expect(toPermission('')).toBeNull();
  });
});
