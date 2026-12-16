import type { StatusTone } from '@shared/ui';
import type { AppModule, ModuleKind } from './types';

export const MODULE_KINDS: Record<ModuleKind, { label: string; description: string; tone: StatusTone }> = {
  parent: { label: 'Padre', description: 'Agrupa otros módulos en el menú', tone: 'info' },
  single: { label: 'Único', description: 'Pantalla en el primer nivel del menú', tone: 'neutral' },
  child: { label: 'Hijo', description: 'Pantalla dentro de un módulo padre', tone: 'neutral' },
};

export const kindOf = ({ type, parentId }: Pick<AppModule, 'type' | 'parentId'>): ModuleKind => {
  if (type === 'GROUP') return 'parent';
  return parentId === null ? 'single' : 'child';
};

/** Mismas reglas que el backend (él es quien valida). */
export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const SLUG_MAX_LENGTH = 40;
export const NAME_MAX_LENGTH = 80;
export const DESCRIPTION_MAX_LENGTH = 300;
export const MAX_MODULE_DEPTH = 3;

/** Permisos del catálogo (`admin.modules.*` en el backend). */
export const MODULE_PERMISSIONS = { read: 'modules:read', manage: 'modules:manage' } as const;
