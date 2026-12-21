/** Cambios de una selección: lo que se agrega y lo que se quita respecto a lo guardado. */
export interface IdSetDiff {
  added: number[];
  removed: number[];
  total: number;
}

export function diffIdSets(original: ReadonlySet<number>, selected: ReadonlySet<number>): IdSetDiff {
  const added = [...selected].filter((id) => !original.has(id));
  const removed = [...original].filter((id) => !selected.has(id));
  return { added, removed, total: added.length + removed.length };
}

export const sameIdSet = (a: ReadonlySet<number>, b: ReadonlySet<number>) =>
  a.size === b.size && [...a].every((id) => b.has(id));
