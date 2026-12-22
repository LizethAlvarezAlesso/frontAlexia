import { useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import type {
  DataTableDensity,
  DataTableExportContext,
  DataTableProps,
  RowId,
  TableFilter,
} from '../types/dataTable.types';
import { filterRows } from '../utils/filter.utils';
import { getLastPage, paginateRows } from '../utils/pagination.utils';
import { defaultGetRowId } from '../utils/row.utils';
import { searchRows } from '../utils/search.utils';
import { sortRows } from '../utils/sorting.utils';
import { useControllableState } from './useControllableState';
import { useStableCallback } from './useStableCallback';
import { ROW_ACTIONS_COLUMN_ID, useTableColumns } from './useTableColumns';
import { useTableData } from './useTableData';
import { useTableFilters } from './useTableFilters';
import { useTablePreferences } from './useTablePreferences';
import { usePageClamp, useTablePagination } from './useTablePagination';
import { useTableSelection } from './useTableSelection';
import { useTableSorting } from './useTableSorting';

const NO_ROW_IDS: RowId[] = [];

/** Si los filtros controlados cambian desde fuera, vuelve a la primera página. */
function useFirstPageOnFilterChange(
  filters: TableFilter[],
  search: string,
  enabled: boolean,
  goToFirstPage: () => void,
) {
  const key = JSON.stringify([filters, search]);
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
    onSearchChange,
    onDensityChange,
    searchMode = filterMode,
  } = props;
  const enableSearch = props.enableSearch ?? (props.search !== undefined || onSearchChange !== undefined);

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

  const searchState = useControllableState<string>({
    value: props.search,
    defaultValue: props.defaultSearch ?? '',
    onChange: (next) => {
      onSearchChange?.(next);
      goToFirstPage();
      dropSelection();
    },
  });
  const search = enableSearch ? searchState.value : '';
  const setSearch = searchState.set;

  const preferences = useTablePreferences(props);
  const { saveDensity } = preferences;
  const densityState = useControllableState<DataTableDensity>({
    value: props.density,
    defaultValue: preferences.storedDensity ?? props.defaultDensity ?? 'normal',
    onChange: (next) => {
      saveDensity(next);
      onDensityChange?.(next);
    },
  });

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
  useFirstPageOnFilterChange(filters, search, props.page === undefined, goToFirstPage);

  const columnModel = useTableColumns({
    ...props,
    controlColumnCount: Number(enableExpandableRows) + Number(enableSelection),
    storedVisibility: preferences.storedColumnVisibility,
    onPersistVisibility: preferences.saveColumnVisibility,
  });

  /* ---------------------------- Filas visibles --------------------------- */

  const searchedRows = useMemo(
    () => (searchMode === 'client' && search.trim() !== '' ? searchRows(rows, search, columns) : rows),
    [searchMode, search, rows, columns],
  );
  const filteredRows = useMemo(
    () => (enableFilters && filterMode === 'client' ? filterRows(searchedRows, filters, columns) : searchedRows),
    [enableFilters, filterMode, searchedRows, filters, columns],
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

  /** Quita filtros y búsqueda (estado sin resultados, chips, toolbar). */
  const clearAll = useStableCallback(() => {
    filtering.clearFilters();
    if (searchState.get() !== '') setSearch('');
  });

  const getExportContext = (format: string | undefined): DataTableExportContext<T> => ({
    format,
    scope: isServerPaginated ? 'page' : 'all',
    rows: isServerPaginated ? pageRows : sortedRows,
    columns: columnModel.visibleColumns.map(({ def }) => def).filter(({ id }) => id !== ROW_ACTIONS_COLUMN_ID),
    query: { page, pageSize: pagination.pageSize, filters, sorting, search },
  });

  const resetTable = useStableCallback(() => {
    filtering.resetFilters();
    setSearch(searchState.initialValue);
    sort.resetSorting();
    pagination.resetPagination();
    selection.resetSelection();
    columnModel.resetColumnVisibility();
    expansion.set(expansion.initialValue);
  });

  const { getSelectedRows } = selection;
  const { clearFilter } = filtering;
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
      clearFilters: clearAll,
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
      clearAll,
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
    clearAll,
    enableSearch,
    search,
    setSearch,
    density: densityState.value,
    setDensity: densityState.set,
    getExportContext,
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
