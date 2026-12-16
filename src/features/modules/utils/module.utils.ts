import { SLUG_MAX_LENGTH } from '../constants';
import type { AppModule } from '../types';

/** "Configuración de Roles" → "configuracion-de-roles": sugerencia de ruta a partir del nombre. */
export function toSlug(name: string): string {
  return name
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, SLUG_MAX_LENGTH)
    .replace(/-+$/, '');
}

/** Ruta que tendrá la pantalla, para mostrarla mientras se escribe. El backend la calcula igual. */
export function previewRoute(parent: Pick<AppModule, 'code'> | undefined, slug: string): string {
  const segments = [...(parent ? parent.code.split('.') : []), slug || '…'];
  return `/${segments.join('/')}`;
}

/** Un módulo no puede quedar dentro de sí mismo ni de sus descendientes. */
export const isInside = (candidate: Pick<AppModule, 'code'>, module: Pick<AppModule, 'code'>) =>
  candidate.code === module.code || candidate.code.startsWith(`${module.code}.`);
