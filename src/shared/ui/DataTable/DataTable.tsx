import { useMemo, useRef, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import LinearProgress from '@mui/material/LinearProgress';
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import { HEADER_BACKGROUND } from './components/dataTable.styles';
import { DataTableBody } from './components/DataTableBody';
import { DataTableColumnMenu } from './components/DataTableColumnMenu';
import { DataTableEmptyState } from './components/DataTableEmptyState';
import { DataTableErrorState } from './components/DataTableErrorState';
import { DataTableFilterChips } from './components/DataTableFilterChips';
import { DataTableFilters } from './components/DataTableFilters';
import { DataTableHeader } from './components/DataTableHeader';
import { DataTablePagination } from './components/DataTablePagination';
import { DataTableSkeleton } from './components/DataTableSkeleton';
import { DataTableToolbar } from './components/DataTableToolbar';
import { useDataTable } from './hooks/useDataTable';
import { usePinnedOffsets } from './hooks/usePinnedOffsets';
import { useStableCallback } from './hooks/useStableCallback';
import type { ColumnPin } from './hooks/useTableColumns';
import type { DataTableProps, SelectionContext } from './types/dataTable.types';

/**
 * Tabla genérica de la app: columnas declarativas, filtros por columna, orden, paginación y
 * selección, en cliente o en servidor. No conoce entidades de negocio ni hace peticiones.
 * Guía de uso en `README.md`, junto a este archivo.
 */
export function DataTable<T>(props: DataTableProps<T>) {
  const {
    columns,
    enablePagination = true,
    enableFilters = true,
    enableSorting = true,
    enableColumnVisibility = false,
    filterMode = 'client',
    showFilterChips = false,
    loading = false,
    refreshing = false,
    error,
    errorMessage,
    onRetry,
    emptyMessage,
    noResultsMessage,
    ariaLabel,
    title,
    toolbarActions,
    density = 'normal',
    stickyHeader = false,
    maxHeight = stickyHeader ? '70vh' : undefined,
    sx,
    onRowClick,
    renderToolbar,
    renderBulkActions,
    renderHeader,
    renderPagination,
    renderEmptyState,
    renderErrorState,
    renderLoadingState,
  } = props;

  const table = useDataTable(props);
  const { enableExpandableRows, enableSelection, filtering, hasData, pageRows, selection, totalRows } = table;
  const { filters, clearFilters } = filtering;
  const { visibleColumns, isColumnVisible, setColumnVisible } = table.columns;

  const tableRef = useRef<HTMLTableElement>(null);
  const handleRowClick = useStableCallback((row: T) => onRowClick?.(row));

  const hasLeftPin = visibleColumns.some(({ pin }) => pin?.side === 'left');
  const controlPins = useMemo<{ expand?: ColumnPin; select?: ColumnPin }>(
    () =>
      hasLeftPin
        ? {
            expand: { side: 'left', index: 0, isEdge: false },
            select: { side: 'left', index: Number(enableExpandableRows), isEdge: false },
          }
        : {},
    [hasLeftPin, enableExpandableRows],
  );
  const pinnedIds = visibleColumns.filter(({ pin }) => pin).map(({ def }) => def.id);
  usePinnedOffsets(
    tableRef,
    pinnedIds.length > 0 ? JSON.stringify([pinnedIds, enableExpandableRows, enableSelection]) : '',
  );

  const controlColumnCount = Number(enableExpandableRows) + Number(enableSelection);
  const columnCount = visibleColumns.length + controlColumnCount;
  const activeFilters = enableFilters ? filters : [];
  const hasFilterControls = enableFilters && visibleColumns.some(({ def }) => def.filter);

  const selectionContext: SelectionContext<T> = {
    selectedRows: selection.selectedRows,
    selectedRowIds: selection.selectedRowIds,
    clearSelection: selection.clearSelection,
  };

  /* -------------------------------- Toolbar ------------------------------- */

  const showToolbar =
    props.enableToolbar ??
    Boolean(title || toolbarActions || hasFilterControls || enableColumnVisibility || enableSelection);

  const renderToolbarSection = () => {
    if (renderToolbar) {
      return renderToolbar({
        ...selectionContext,
        totalRows,
        filters: activeFilters,
        clearFilters,
        filtersVisible: table.filtersVisible,
        toggleFilters: table.toggleFilters,
      });
    }
    if (!showToolbar) return null;
    return (
      <DataTableToolbar
        title={title}
        totalRows={loading && !hasData ? null : totalRows}
        selectedCount={enableSelection ? selection.selectedRowIds.length : 0}
        bulkActions={renderBulkActions?.(selectionContext)}
        actions={toolbarActions}
        columnMenu={
          enableColumnVisibility && (
            <DataTableColumnMenu
              columns={columns}
              isColumnVisible={isColumnVisible}
              onColumnVisibleChange={setColumnVisible}
            />
          )
        }
        hasFilters={hasFilterControls}
        activeFilterCount={activeFilters.length}
        filtersVisible={table.filtersVisible}
        onToggleFilters={table.toggleFilters}
        onClearFilters={clearFilters}
      />
    );
  };

  /* ------------------------------ Encabezado ------------------------------ */

  const defaultHeader = (
    <>
      <DataTableHeader
        columns={visibleColumns}
        controlPins={controlPins}
        density={density}
        enableSorting={enableSorting}
        sorting={table.sorting}
        onToggleSort={table.toggleSort}
        enableExpandableRows={enableExpandableRows}
        enableSelection={enableSelection}
        selectionMode={table.selectionMode}
        isPageSelected={table.isPageSelected}
        isPagePartiallySelected={table.isPagePartiallySelected}
        hasSelectableRows={table.hasSelectableRows}
        onTogglePage={table.togglePageSelection}
      />
      {hasFilterControls && (
        <DataTableFilters
          columns={visibleColumns}
          controlPins={controlPins}
          density={density}
          enableExpandableRows={enableExpandableRows}
          enableSelection={enableSelection}
          filters={filters}
          visible={table.filtersVisible}
          getControlKey={filtering.getControlKey}
          onFilterChange={filtering.setFilterValue}
        />
      )}
    </>
  );

  /* -------------------------------- Cuerpo -------------------------------- */

  const renderErrorContent = () =>
    renderErrorState?.({ error, onRetry }) ?? (
      <DataTableErrorState error={error} errorMessage={errorMessage} onRetry={onRetry} />
    );

  const renderEmptyContent = () => {
    // En cliente sabemos si hay registros ocultos por los filtros; en servidor, se asume.
    const context = {
      hasActiveFilters: activeFilters.length > 0 && (filterMode === 'server' || hasData),
      clearFilters,
    };
    return (
      renderEmptyState?.(context) ?? (
        <DataTableEmptyState {...context} emptyMessage={emptyMessage} noResultsMessage={noResultsMessage} />
      )
    );
  };

  const renderMessage = (content: ReactNode) => (
    <TableRow>
      <TableCell colSpan={columnCount} sx={{ borderBottom: 0 }}>
        {content}
      </TableCell>
    </TableRow>
  );

  const renderBodyContent = () => {
    if (loading && !hasData) {
      return renderLoadingState ? (
        renderMessage(renderLoadingState())
      ) : (
        <DataTableSkeleton
          columns={visibleColumns}
          controlColumnCount={controlColumnCount}
          pageSize={table.pageSize}
          density={density}
        />
      );
    }
    if (error && !hasData) return renderMessage(renderErrorContent());
    if (pageRows.length === 0) return renderMessage(renderEmptyContent());
    return (
      <DataTableBody
        rows={pageRows}
        getRowId={table.getRowId}
        getRowLabel={props.getRowLabel}
        columns={visibleColumns}
        controlPins={controlPins}
        density={density}
        selectedIds={selection.selectedIdSet}
        expandedIds={table.expandedIdSet}
        isDisabled={table.isDisabled}
        isSelectable={table.isSelectable}
        isRowExpandable={props.isRowExpandable}
        enableSelection={enableSelection}
        enableExpandableRows={enableExpandableRows}
        onToggleSelected={table.toggleRowSelection}
        onToggleExpanded={table.toggleExpanded}
        onRowClick={onRowClick ? handleRowClick : undefined}
        getRowProps={props.getRowProps}
        renderExpandedRow={props.renderExpandedRow}
        renderRow={props.renderRow}
      />
    );
  };

  /* ------------------------------ Paginación ------------------------------ */

  const paginationContext = {
    page: table.page,
    pageSize: table.pageSize,
    totalRows,
    onPageChange: table.changePage,
    onPageSizeChange: table.changePageSize,
  };

  const isBusy = loading || refreshing;

  return (
    <Paper sx={[{ overflow: 'hidden' }, ...(Array.isArray(sx) ? sx : [sx])]}>
      {/* Alto reservado: la barra aparece sin empujar la tabla. */}
      <Box sx={{ height: 4 }}>{isBusy && <LinearProgress aria-label="Cargando información" />}</Box>

      {renderToolbarSection()}
      {showFilterChips && (
        <DataTableFilterChips columns={columns} filters={activeFilters} onClearFilter={filtering.clearFilter} />
      )}
      {Boolean(error) && hasData && <Box sx={{ px: 2, pb: 1.5 }}>{renderErrorContent()}</Box>}

      <TableContainer sx={{ maxHeight }}>
        <Table
          ref={tableRef}
          size="small"
          aria-label={ariaLabel ?? (typeof title === 'string' ? title : undefined)}
          aria-busy={isBusy}
          // Con bordes colapsados, las celdas fijas pierden su borde al desplazarse.
          sx={{
            borderCollapse: 'separate',
            '& .MuiTableCell-root:not(.MuiTableCell-paddingCheckbox)': { px: { xs: 1, sm: 2 } },
          }}
        >
          <TableHead
            sx={{
              bgcolor: HEADER_BACKGROUND,
              // La línea inferior va solo al final del encabezado, no entre títulos y filtros.
              ...(hasFilterControls &&
                table.filtersVisible && { '& > tr:not(:last-of-type) > .MuiTableCell-root': { borderBottom: 0 } }),
              ...(stickyHeader && { position: 'sticky', top: 0, zIndex: 2 }),
            }}
          >
            {renderHeader
              ? renderHeader({
                  columns: visibleColumns.map(({ def }) => def),
                  sorting: table.sorting,
                  toggleSort: table.toggleSort,
                  defaultHeader,
                })
              : defaultHeader}
          </TableHead>
          <TableBody>{renderBodyContent()}</TableBody>
        </Table>
      </TableContainer>

      {enablePagination &&
        (renderPagination?.(paginationContext) ?? (
          <DataTablePagination
            {...paginationContext}
            rowCount={pageRows.length}
            rowsPerPageOptions={props.rowsPerPageOptions}
          />
        ))}
    </Paper>
  );
}
