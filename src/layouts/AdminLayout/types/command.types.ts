import type { ReactNode } from 'react';

/** Página o acción disponible en el buscador global. */
export interface Command {
  id: string;
  label: string;
  icon: ReactNode;
  group: 'Páginas' | 'Acciones';
  /** Texto secundario, p. ej. la sección del menú. */
  hint?: string;
  /** Términos de búsqueda adicionales. */
  keywords?: string;
  run: () => void;
}
