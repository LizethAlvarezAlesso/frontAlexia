import { useEffect, type RefObject } from 'react';

/**
 * Publica en el contenedor si queda contenido oculto a la izquierda o a la derecha
 * (`data-overflow-left` / `data-overflow-right`). Solo toca atributos: no vuelve a renderizar.
 */
export function useScrollShadows(containerRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const update = () => {
      const { scrollLeft, scrollWidth, clientWidth } = container;
      // `scrollLeft` puede tener decimales con zoom: 1 px de tolerancia.
      container.dataset.overflowLeft = String(scrollLeft > 1);
      container.dataset.overflowRight = String(scrollLeft + clientWidth < scrollWidth - 1);
    };

    update();
    container.addEventListener('scroll', update, { passive: true });
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(update);
    observer?.observe(container);
    const table = container.firstElementChild;
    if (table) observer?.observe(table);
    return () => {
      container.removeEventListener('scroll', update);
      observer?.disconnect();
    };
  }, [containerRef]);
}
