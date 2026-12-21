/**
 * Se puede marcar o desmarcar si quien edita puede concederlo, o si el rol ya lo tenía (quitarlo, o
 * volver a ponerlo, no concede nada nuevo). El backend aplica la misma regla.
 */
export const isEditablePermission = (
  id: number,
  grantable: ReadonlySet<number>,
  original: ReadonlySet<number>,
  selected: ReadonlySet<number>,
) => grantable.has(id) || original.has(id) || selected.has(id);
