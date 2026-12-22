import { EntityIdentity } from '@shared/ui';

/**
 * Persona en una tabla o lista: iniciales, nombre y correo. Usa la identidad compartida para verse
 * igual que en Usuarios.
 */
export function PersonCell({ name, email }: { name: string; email: string }) {
  return <EntityIdentity title={name} subtitle={email} size="small" />;
}
