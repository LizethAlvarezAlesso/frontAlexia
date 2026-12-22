import { useEffect, type RefObject } from 'react';

export type PinSide = 'left' | 'right';

export const getPinVariable = (side: PinSide, index: number) => `--data-table-pin-${side}-${index}`;

/**
 * Calcula la posición de cada columna fija a partir de su ancho REAL y la publica como variable
 * CSS en la tabla: al cambiar los anchos no se vuelve a renderizar ninguna fila.
 *
 * @param signature Cambia cuando cambian las columnas fijas; vacía si no hay ninguna.
 */
export function usePinnedOffsets(tableRef: RefObject<HTMLTableElement | null>, signature: string) {
  useEffect(() => {
    const table = tableRef.current;
    const headerRow = table?.tHead?.rows[0];
    if (!signature || !table || !headerRow || typeof ResizeObserver === 'undefined') return;

    const cells = Array.from(headerRow.cells);
    const left = cells.filter((cell) => cell.dataset.pinned === 'left');
    const right = cells.filter((cell) => cell.dataset.pinned === 'right').reverse();

    const publish = (side: PinSide, pinned: HTMLTableCellElement[]) => {
      let offset = 0;
      pinned.forEach((cell, index) => {
        table.style.setProperty(getPinVariable(side, index), `${offset}px`);
        offset += cell.getBoundingClientRect().width;
      });
    };

    const observer = new ResizeObserver(() => {
      publish('left', left);
      publish('right', right);
    });
    [...left, ...right].forEach((cell) => observer.observe(cell));
    return () => observer.disconnect();
  }, [tableRef, signature]);
}
