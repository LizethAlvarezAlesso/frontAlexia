import { useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import type { DataTableProps, RowId, TableFilter } from '../types/dataTable.types';
import { filterRows } from '../utils/filter.utils';
import { getLastPage, paginateRows } from '../utils/pagination.utils';
import { defaultGetRowId } from '../utils/row.utils';
import { sortRows } from '../utils/sorting.utils';
import { useControllableState } from './useControllableState';
import { useStableCallback } from './useStableCallback';
import { useTableColumns } from './useTableColumns';
import { useTableData } from './useTableData';
import { useTableFilters } from './useTableFilters';
import { usePageClamp, useTablePagination } from './useTablePagination';
import { useTableSelection } from './useTableSelection';
import { useTableSorting } from './useTableSorting';

const NO_ROW_IDS: RowId[] = [];

/** Si los filtros controlados cambian desde fuera, vuelve a la primera página. */
function useFirstPageOnFilterChange(filters: TableFilter[], enabled: boolean, goToFirstPage: () => void) {
  const key = JSON.stringify(filters);
  const previousKey = useRef(key);

  useEffect(() => {
    if (previousKey.current === key) return;
    previousKey.current = key;
    if (enabled) goToFirstPage();
  }, [key, enabled, goToFirstPage]);
}

/**
 * Coordina los hooks de la tabla. En modo cliente el orden es siempre:
 * datos → filtrado → ordenamiento → paginación → render.
 */
export function useDataTable<T>(props: DataTableProps<T>) {
  const {
    ref,
    columns,
    getRowId = defaultGetRowId,
    enablePagination = true,
    enableFilters = true,
    enableSorting = true,
    paginationMode = 'client',
    filterMode = 'client',
    sortingMode = 'client',
    selectionMode = 'multiple',
    keepSelection = false,
    enableSelection = false,
    enableExpandableRows = Boolean(props.renderExpandedRow),
    loading = false,
    error,
    totalRows: serverTotal,
    isRowDisabled,
    isRowSelectable,
    onFiltersChange,
    onSortingChange,
  } = props;

  const { rows, getRows, applyChange } = useTableData({ ...props, getRowId });
  const pagination = useTablePagination(props);
  const { setPage } = pagination;

  const selection = useTableSelection({
    ...props,
    mode: selectionMode,
    rows,
    getRows,
    getRowId,
    rememberRows: paginationMode === 'server',
  });
  const { toggleRow, clearSelection } = selection;

  const expansion = useControllableState<RowId[]>({
    value: props.expandedRowIds,
    defaultValue: props.defaultExpandedRowIds ?? NO_ROW_IDS,
    onChange: props.onExpandedRowsChange,
  });
  const expandedIdSet = useMemo(() => new Set(expansion.value), [expansion.value]);

  const filtersVisibility = useControllableState<boolean>({
    value: props.filtersVisible,
    defaultValue: props.defaultFiltersVisible ?? true,
    onChange: props.onFiltersVisibleChange,
  });

  /** Filtros, orden o página muestran otras filas: la selección se descarta salvo `keepSelection`. */
  const dropSelection = () => {
    if (!keepSelection) clearSelection();
  };
  const goToFirstPage = useStableCallback(() => setPage(0));

  const filtering = useTableFilters({
    ...props,
    onFiltersChange: (next) => {
      onFiltersChange?.(next);
      goToFirstPage();
      dropSelection();
    },
  });
  const { filters } = filtering;

  const sort = useTableSorting({
    ...props,
    onSortingChange: (next) => {
      onSortingChange?.(next);
      goToFirstPage();
      dropSelection();
    },
  });
  const { sorting } = sort;

  // Con la página controlada, el padre decide (p. ej. al restaurar página y filtros desde la URL).
  useFirstPageOnFilterChange(filters, props.page === undefined, goToFirstPage);

  const columnModel = useTableColumns({
    ...props,
    controlColumnCount: Number(enableExpandableRows) + Number(enableSelection),
  });

  /* ---------------------------- Filas visibles --------------------------- */

  const filteredRows = useMemo(
    () => (enableFilters && filterMode === 'client' ? filterRows(rows, filters, columns) : rows),
    [enableFilters, filterMode, rows, filters, columns],
  );
  const sortedRows = useMemo(
    () => (enableSorting && sortingMode === 'client' ? sortRows(filteredRows, sorting, columns) : filteredRows),
    [enableSorting, sortingMode, filteredRows, sorting, columns],
  );

  const isServerPaginated = paginationMode === 'server';
  const totalRows = isServerPaginated ? (serverTotal ?? null) : sortedRows.length;
  const lastPage = totalRows === null ? null : getLastPage(totalRows, pagination.pageSize);
  const page = lastPage === null ? pagination.page : Math.min(pagination.page, lastPage);

  // Durante una carga o un error el total puede ser un 0 provisional: no debe mover la página.
  const isTotalReliable = enablePagination && !loading && !error;
  usePageClamp({ page: pagination.page, lastPage: isTotalReliable ? lastPage : null, setPage });

  const pageRows = useMemo(
    () => (enablePagination && !isServerPaginated ? paginateRows(sortedRows, page, pagination.pageSize) : sortedRows),
    [enablePagination, isServerPaginated, sortedRows, page, pagination.pageSize],
  );

  /* ------------------------------ Selección ------------------------------ */

  const isDisabled = (row: T) => isRowDisabled?.(row) ?? false;
  const isSelectable = (row: T) => !isDisabled(row) && (isRowSelectable?.(row) ?? true);

  const selectablePageIds = enableSelection ? pageRows.filter(isSelectable).map(getRowId) : NO_ROW_IDS;
  const selectedOnPage = selectablePageIds.filter((id) => selection.selectedIdSet.has(id)).length;
  const isPageSelected = selectablePageIds.length > 0 && selectedOnPage === selectablePageIds.length;

  const togglePageSelection = () => selection.setRowsSelected(selectablePageIds, !isPageSelected);

  /* ------------------------------- Acciones ------------------------------ */

  const changePage = useStableCallback((next: number) => {
    setPage(next);
    dropSelection();
  });
  const changePageSize = useStableCallback((next: number) => {
    pagination.setPageSize(next);
    dropSelection();
  });
  const resetPagination = useStableCallback(() => {
    pagination.resetPagination();
    dropSelection();
  });

  const toggleExpanded = useStableCallback((id: RowId) => {
    const current = expansion.get();
    expansion.set(current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  });
  const renameExpanded = (id: RowId, nextId: RowId | undefined) => {
    const current = expansion.get();
    if (id === nextId || !current.includes(id)) return;
    expansion.set(current.flatMap((item) => (item !== id ? [item] : nextId === undefined ? [] : [nextId])));
  };

  const removeRow = useStableCallback((id: RowId) => {
    if (!applyChange({ type: 'remove', id })) return;
    selection.renameRow(id, undefined);
    renameExpanded(id, undefined);
  });
  const replaceRow = useStableCallback((id: RowId, row: T) => {
    if (!applyChange({ type: 'replace', id, row })) return;
    selection.renameRow(id, getRowId(row));
    renameExpanded(id, getRowId(row));
  });

  const resetTable = useStableCallback(() => {
    filtering.resetFilters();
    sort.resetSorting();
    pagination.resetPagination();
    selection.resetSelection();
    columnModel.resetColumnVisibility();
    expansion.set(expansion.initialValue);
  });

  const { getSelectedRows } = selection;
  const { clearFilter, clearFilters } = filtering;
  const { resetSorting } = sort;

  useImperativeHandle(
    ref,
    () => ({
      replaceRowTable: replaceRow,
      updateRowTable: (id, changes) => {
        applyChange({ type: 'update', id, changes });
      },
      removeRowTable: removeRow,
      insertRowTable: (row) => {
        applyChange({ type: 'insert', row });
      },
      clearFilters,
      clearFilter,
      resetPagination,
      resetSorting,
      resetTable,
      getSelectedRows,
    }),
    [
      applyChange,
      replaceRow,
      removeRow,
      clearFilters,
      clearFilter,
      resetPagination,
      resetSorting,
      resetTable,
      getSelectedRows,
    ],
  );

  return {
    getRowId,
    enableSelection,
    enableExpandableRows,
    selectionMode,
    /** Hay registros cargados, aunque los filtros los oculten. */
    hasData: rows.length > 0,
    pageRows,
    totalRows,
    columns: columnModel,
    filtering,
    filtersVisible: filtersVisibility.value,
    toggleFilters: () => filtersVisibility.set(!filtersVisibility.value),
    sorting,
    toggleSort: sort.toggleSort,
    page,
    pageSize: pagination.pageSize,
    changePage,
    changePageSize,
    selection,
    toggleRowSelection: toggleRow,
    isPageSelected,
    isPagePartiallySelected: selectedOnPage > 0 && !isPageSelected,
    hasSelectableRows: selectablePageIds.length > 0,
    togglePageSelection,
    isDisabled,
    isSelectable,
    expandedIdSet,
    toggleExpanded,
  };
}
