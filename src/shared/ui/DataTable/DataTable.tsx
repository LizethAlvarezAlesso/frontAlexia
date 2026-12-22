import { useMemo, useRef, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Collapse from '@mui/material/Collapse';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import LinearProgress from '@mui/material/LinearProgress';
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import { SideDrawer } from '../SideDrawer/SideDrawer';
import { ClearFiltersButton } from './components/ClearFiltersButton';
import { DataTableAddButton } from './components/DataTableAddButton';
import { getContainerStyles, getHeaderStyles, getScrollShadowStyles } from './components/dataTable.styles';
import { DataTableBody } from './components/DataTableBody';
import { DataTableColumnMenu } from './components/DataTableColumnMenu';
import { DataTableDensityMenu } from './components/DataTableDensityMenu';
import { DataTableEmptyState } from './components/DataTableEmptyState';
import { DataTableErrorState } from './components/DataTableErrorState';
import { DataTableExportButton } from './components/DataTableExportButton';
import { DataTableFilterChips } from './components/DataTableFilterChips';
import { DataTableFilterFields } from './components/DataTableFilterPanel';
import { DataTableHeader } from './components/DataTableHeader';
import { DataTablePagination } from './components/DataTablePagination';
import { DataTableSearch } from './components/DataTableSearch';
import { DataTableSkeleton } from './components/DataTableSkeleton';
import { DataTableToolbar, type ToolbarFilterButton } from './components/DataTableToolbar';
import { useDataTable } from './hooks/useDataTable';
import { usePinnedOffsets } from './hooks/usePinnedOffsets';
import { useScrollShadows } from './hooks/useScrollShadows';
import { useStableCallback } from './hooks/useStableCallback';
import type { ColumnPin } from './hooks/useTableColumns';
import type { ColumnDef, DataTableProps, FilterPlacement, SelectionContext } from './types/dataTable.types';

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
    emptyDescription,
    emptyAction,
    noResultsMessage,
    ariaLabel,
    title,
    description,
    toolbarActions,
    filterPlacement = 'header',
    headerMode = 'default',
    onAdd,
    addLabel = 'Agregar',
    addActions,
    enableDensitySelector = false,
    onExport,
    exportFormats,
    searchPlaceholder,
    searchDebounceMs,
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
  const { enableExpandableRows, enableSelection, filtering, hasData, pageRows, selection, totalRows, density } = table;
  const { filters } = filtering;
  const { clearAll } = table;
  const { visibleColumns, isColumnVisible, setColumnVisible } = table.columns;

  const theme = useTheme();
  // Debajo de `md` (móvil y tableta vertical) los filtros rápidos y avanzados van a un cajón.
  const isNarrow = useMediaQuery(theme.breakpoints.down('md'));
  const [drawerOpen, setDrawerOpen] = useState(false);

  const tableRef = useRef<HTMLTableElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  useScrollShadows(scrollRef);
  const addButtonActions = addActions ?? (onAdd ? [{ label: addLabel, onClick: onAdd }] : []);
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
  const activeSearch = table.search.trim();
  const activeFilterCount = activeFilters.length + (activeSearch !== '' ? 1 : 0);

  const placementOf = (column: ColumnDef<T>): FilterPlacement => column.filterPlacement ?? filterPlacement;
  const isHeaderFilter = (column: ColumnDef<T>) => placementOf(column) === 'header';
  const isSmartHeader = headerMode === 'smart' && !renderHeader;
  // Una sola fila de encabezado: en modo `smart` los filtros de encabezado viven en el título;
  // en `default` pasan al panel de filtros (que se muestra u oculta desde la toolbar).
  const headerFilterColumns = enableFilters ? visibleColumns.filter(({ def }) => def.filter && isHeaderFilter(def)) : [];
  const smartHeaderCount = isSmartHeader ? headerFilterColumns.length : 0;
  // Fuera del encabezado, un filtro sigue disponible aunque su columna esté oculta.
  const toolbarFilterColumns = enableFilters ? columns.filter((c) => c.filter && placementOf(c) === 'toolbar') : [];
  const panelFilterColumns = enableFilters
    ? [
        ...(isSmartHeader ? [] : headerFilterColumns.map(({ def }) => def)),
        ...columns.filter((c) => c.filter && placementOf(c) === 'panel'),
      ]
    : [];
  const drawerFilterColumns = isNarrow ? [...toolbarFilterColumns, ...panelFilterColumns] : [];
  const hasPanel = !isNarrow && panelFilterColumns.length > 0;

  const renderFilterFields = (fieldColumns: ColumnDef<T>[], layout: 'inline' | 'grid') => (
    <DataTableFilterFields
      columns={fieldColumns}
      filters={filters}
      getControlKey={filtering.getControlKey}
      onFilterChange={filtering.setFilterValue}
      layout={layout}
    />
  );

  const countIn = (fieldColumns: ColumnDef<T>[]) =>
    activeFilters.filter(({ columnId }) => fieldColumns.some(({ id }) => id === columnId)).length;

  const getFilterButton = (): ToolbarFilterButton | undefined => {
    if (drawerFilterColumns.length > 0) {
      return {
        kind: 'drawer',
        expanded: drawerOpen,
        onClick: () => setDrawerOpen(true),
        count: countIn(drawerFilterColumns),
      };
    }
    if (hasPanel) {
      return {
        kind: 'toggle',
        expanded: table.filtersVisible,
        onClick: table.toggleFilters,
        count: countIn(panelFilterColumns),
      };
    }
    return undefined;
  };

  const selectionContext: SelectionContext<T> = {
    selectedRows: selection.selectedRows,
    selectedRowIds: selection.selectedRowIds,
    clearSelection: selection.clearSelection,
  };

  /* -------------------------------- Toolbar ------------------------------- */

  const showToolbar =
    props.enableToolbar ??
    Boolean(
      title ||
        description ||
        toolbarActions ||
        addButtonActions.length > 0 ||
        smartHeaderCount > 0 ||
        toolbarFilterColumns.length > 0 ||
        panelFilterColumns.length > 0 ||
        table.enableSearch ||
        enableDensitySelector ||
        onExport ||
        enableColumnVisibility ||
        enableSelection,
    );

  const renderToolbarSection = () => {
    if (renderToolbar) {
      return renderToolbar({
        ...selectionContext,
        totalRows,
        filters: activeFilters,
        clearFilters: clearAll,
        filtersVisible: table.filtersVisible,
        toggleFilters: table.toggleFilters,
        search: table.search,
        setSearch: table.setSearch,
        density,
        setDensity: table.setDensity,
      });
    }
    if (!showToolbar) return null;
    return (
      <DataTableToolbar
        addButton={addButtonActions.length > 0 && <DataTableAddButton actions={addButtonActions} label={addLabel} />}
        title={title}
        description={description}
        // Con paginación, el total ya está en el pie: la toolbar no lo repite.
        totalRows={enablePagination || (loading && !hasData) ? null : totalRows}
        selectedCount={enableSelection ? selection.selectedRowIds.length : 0}
        bulkActions={renderBulkActions?.(selectionContext)}
        actions={toolbarActions}
        search={
          table.enableSearch && (
            <DataTableSearch
              value={table.search}
              onCommit={table.setSearch}
              placeholder={searchPlaceholder}
              debounceMs={searchDebounceMs}
            />
          )
        }
        quickFilters={!isNarrow && toolbarFilterColumns.length > 0 && renderFilterFields(toolbarFilterColumns, 'inline')}
        filterButton={getFilterButton()}
        clearFiltersButton={
          (smartHeaderCount > 0 || hasPanel || toolbarFilterColumns.length > 0 || drawerFilterColumns.length > 0) && (
            // Cuenta columnas filtradas; no toca búsqueda, orden ni columnas.
            <ClearFiltersButton count={activeFilters.length} onClear={filtering.clearFilters} />
          )
        }
        densityMenu={enableDensitySelector && !enableColumnVisibility && <DataTableDensityMenu density={density} onChange={table.setDensity} />}
        columnMenu={
          enableColumnVisibility && (
            <DataTableColumnMenu
              columns={columns}
              isColumnVisible={isColumnVisible}
              onColumnVisibleChange={setColumnVisible}
              onReset={table.columns.resetColumnVisibility}
              isCustomized={table.columns.isCustomized}
              density={enableDensitySelector ? density : undefined}
              onDensityChange={enableDensitySelector ? table.setDensity : undefined}
            />
          )
        }
        exportButton={
          onExport && (
            <DataTableExportButton
              formats={exportFormats}
              onExport={(format) => onExport(table.getExportContext(format))}
            />
          )
        }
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
        headerMode={isSmartHeader ? 'smart' : 'default'}
        filters={filters}
        isHeaderFilter={(column) => enableFilters && isHeaderFilter(column)}
        getControlKey={filtering.getControlKey}
        onFilterChange={filtering.setFilterValue}
      />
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
      hasActiveFilters: activeFilterCount > 0 && (filterMode === 'server' || hasData),
      clearFilters: clearAll,
    };
    return (
      renderEmptyState?.(context) ?? (
        <DataTableEmptyState
          {...context}
          emptyMessage={emptyMessage}
          emptyDescription={emptyDescription}
          emptyAction={emptyAction}
          noResultsMessage={noResultsMessage}
        />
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
        getRowState={props.getRowState}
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
    // `minWidth: 0`: dentro de un flex o grid, el scroll horizontal queda en la tabla, no en la página.
    <Paper elevation={0} sx={[getContainerStyles, ...(Array.isArray(sx) ? sx : [sx])]}>
      {/* Alto reservado: la barra aparece sin empujar la tabla. */}
      <Box sx={{ height: 4 }}>{isBusy && <LinearProgress aria-label="Cargando información" />}</Box>

      {renderToolbarSection()}
      {hasPanel && (
        <Collapse in={table.filtersVisible} unmountOnExit={false}>
          <Box
            role="group"
            aria-label="Filtros avanzados"
            sx={{ px: 2, pb: 2, pt: 0.5, borderBottom: 1, borderColor: 'divider' }}
          >
            {renderFilterFields(panelFilterColumns, 'grid')}
          </Box>
        </Collapse>
      )}
      {showFilterChips && (
        <Box sx={{ pt: hasPanel && table.filtersVisible ? 1.5 : 0 }}>
          <DataTableFilterChips
            columns={columns}
            filters={activeFilters}
            onClearFilter={filtering.clearFilter}
            search={table.enableSearch ? table.search : ''}
            onClearSearch={() => table.setSearch('')}
            onClearAll={clearAll}
          />
        </Box>
      )}
      {Boolean(error) && hasData && <Box sx={{ px: 2, pb: 1.5 }}>{renderErrorContent()}</Box>}

      <TableContainer ref={scrollRef} sx={[{ maxHeight }, getScrollShadowStyles]}>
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
            sx={[getHeaderStyles, stickyHeader && { position: 'sticky', top: 0, zIndex: 2 }]}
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
      {drawerFilterColumns.length > 0 && (
        <SideDrawer
          open={drawerOpen}
          title="Filtros"
          onClose={() => setDrawerOpen(false)}
          actions={
            <>
              <Button variant="text" onClick={clearAll} disabled={activeFilterCount === 0}>
                Limpiar todos
              </Button>
              <Button onClick={() => setDrawerOpen(false)}>Ver resultados</Button>
            </>
          }
        >
          {renderFilterFields(drawerFilterColumns, 'grid')}
        </SideDrawer>
      )}
    </Paper>
  );
}
