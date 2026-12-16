import { useCallback, useEffect, useEffectEvent } from 'react';
import type { DataTableProps } from '../types/dataTable.types';
import { useControllableState } from './useControllableState';

const DEFAULT_PAGE_SIZE = 25;

type TablePaginationOptions = Pick<
  DataTableProps<unknown>,
  'page' | 'defaultPage' | 'onPageChange' | 'rows' | 'pageSize' | 'onPageSizeChange'
>;

/** Página (base 0) y tamaño de página. `rows` es el tamaño inicial; `pageSize`, el controlado. */
export function useTablePagination({
  page,
  defaultPage = 0,
  onPageChange,
  rows = DEFAULT_PAGE_SIZE,
  pageSize,
  onPageSizeChange,
}: TablePaginationOptions) {
  const pageState = useControllableState<number>({ value: page, defaultValue: defaultPage, onChange: onPageChange });
  const sizeState = useControllableState<number>({ value: pageSize, defaultValue: rows, onChange: onPageSizeChange });

  const { set: setPage, initialValue: initialPage } = pageState;
  const { set: setSize, initialValue: initialSize } = sizeState;

  const setPageSize = useCallback(
    (size: number) => {
      setSize(size);
      setPage(0);
    },
    [setSize, setPage],
  );

  const resetPagination = useCallback(() => {
    setSize(initialSize);
    setPage(initialPage);
  }, [setSize, setPage, initialSize, initialPage]);

  return { page: pageState.value, pageSize: sizeState.value, setPage, setPageSize, resetPagination };
}

interface PageClampOptions {
  page: number;
  /** `null` mientras el total no sea confiable (cargando, con error o desconocido). */
  lastPage: number | null;
  setPage: (page: number) => void;
}

/** Si los registros disminuyen y la página actual deja de existir, retrocede a la última válida. */
export function usePageClamp({ page, lastPage, setPage }: PageClampOptions) {
  const goToPage = useEffectEvent(setPage);

  useEffect(() => {
    if (lastPage !== null && page > lastPage) goToPage(lastPage);
  }, [page, lastPage]);
}
