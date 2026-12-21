import type { ReactNode } from 'react';

/** Elemento seleccionable (p. ej. un permiso): nombre visible y código técnico. */
export interface SelectableItem {
  id: number;
  name: string;
  code: string;
  description?: string | null;
  /** Ícono decorativo de la fila (opcional). */
  icon?: ReactNode;
}

/**
 * Módulo con sus elementos propios y, opcionalmente, submódulos. Sin `children` (o vacío) la
 * navegación es plana, como en Permisos por rol.
 */
export interface SelectionModule<T extends SelectableItem = SelectableItem> {
  /** Estable y único (p. ej. el código del módulo). */
  key: string;
  name: string;
  code: string;
  /** Ícono ya resuelto por la feature; sin él se usa uno genérico de módulo. */
  icon?: ReactNode;
  items: T[];
  children?: SelectionModule<T>[];
}

/** Textos que cambian según el contexto (asignar a un rol, autorizar en un grupo…). */
export interface SelectionTerminology {
  /** «Asignados» / «Autorizados». */
  selected: string;
  /** «Sin asignar» / «Sin autorizar». */
  unselected: string;
  /** «asignados» / «autorizados», para «3 de 10 permisos asignados». */
  selectedAdjective: string;
  /** «permisos». */
  itemPlural: string;
  /** «Buscar permiso». */
  searchPlaceholder: string;
}

/**
 * Estado y reglas de la selección. Las reglas (quién puede marcar qué) las decide la feature; los
 * componentes solo las aplican.
 */
export interface SelectionController {
  selected: ReadonlySet<number>;
  /** Solo consulta: sin casillas habilitadas ni selección masiva. */
  readOnly: boolean;
  /** Se puede marcar o desmarcar. */
  canChange: (id: number) => boolean;
  /** «Seleccionar todos» puede agregarlo (además de poder cambiarlo). */
  canAdd: (id: number) => boolean;
  /** Por qué no se puede cambiar (se muestra en texto). */
  lockReason?: (id: number) => string | undefined;
  onToggle: (id: number, checked: boolean) => void;
  onSetMany: (ids: readonly number[], checked: boolean) => void;
}

export type AssignmentFilter = 'all' | 'selected' | 'unselected';

/**
 * Filtro propio de una feature (p. ej. «Excepciones»). Sustituye a Todos / seleccionados / sin
 * seleccionar cuando el estado de un elemento no es solo marcado o no marcado.
 */
export interface ItemFilter {
  value: string;
  label: string;
  matches: (item: SelectableItem) => boolean;
}

/**
 * Personalización de la lista de elementos. Con `renderItem` la feature dibuja cada fila (debe ser
 * un `li`) con sus propias acciones, y no se muestran casillas ni selección masiva.
 */
export interface ItemListSlots {
  filters?: readonly ItemFilter[];
  renderItem?: (item: SelectableItem, module: SelectionModule) => ReactNode;
}
