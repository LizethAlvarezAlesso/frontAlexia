import type { ReactNode, Ref } from 'react';
import type { SxProps, Theme } from '@mui/material/styles';
import type { TableRowProps } from '@mui/material/TableRow';
import type { RowAction } from '../../RowActionsMenu/RowActionsMenu';

/* ------------------------------------------------------------------ */
/* Básicos                                                             */
/* ------------------------------------------------------------------ */

export type RowId = string | number;
/** `client`: la tabla procesa todos los registros. `server`: solo notifica los cambios. */
export type DataTableMode = 'client' | 'server';
/** `compact` ≈ 44 px por fila, `normal` (estándar) ≈ 52 px y `comfortable` ≈ 64 px. */
export type DataTableDensity = 'compact' | 'normal' | 'comfortable';
/**
 * Dónde vive el control de filtro de una columna. Cada filtro aparece en un solo lugar.
 * `header`: fila bajo los títulos. `toolbar`: filtro rápido junto al buscador.
 * `panel`: panel de filtros avanzados (cajón lateral en pantallas angostas).
 */
export type FilterPlacement = 'header' | 'toolbar' | 'panel';
/**
 * Siempre hay una sola fila de encabezado. `smart`: el título de cada columna con filtro de encabezado
 * es el propio filtro (el nombre funciona como placeholder). `default`: títulos con orden; esos
 * filtros pasan al panel de filtros.
 */
export type HeaderMode = 'default' | 'smart';
export type SelectionMode = 'single' | 'multiple';
export type SortDirection = 'asc' | 'desc';

/* ------------------------------------------------------------------ */
/* Estado serializable (viaja tal cual al backend o a la URL)          */
/* ------------------------------------------------------------------ */

export type FilterPrimitive = string | number | boolean;

/** Rango inclusivo. Un extremo `null` significa "sin límite". */
export type RangeValue<V extends string | number = string | number> = { from: V | null; to: V | null };

export type FilterValue = FilterPrimitive | FilterPrimitive[] | { [key: string]: FilterPrimitive | null };

export type TextFilterOperator = 'contains' | 'equals' | 'startsWith' | 'endsWith';
export type ComparisonFilterOperator =
  | 'equals'
  | 'greaterThan'
  | 'greaterThanOrEqual'
  | 'lessThan'
  | 'lessThanOrEqual';
export type FilterOperator = TextFilterOperator | ComparisonFilterOperator | 'between' | 'in';

export interface TableFilter {
  columnId: string;
  type: FilterType;
  operator: FilterOperator;
  /** Fechas como `YYYY-MM-DD`; rangos como `{ from, to }`. */
  value: FilterValue;
}

export interface TableSort {
  columnId: string;
  direction: SortDirection;
}

/** Contrato sugerido para pedir una página al backend. `page` empieza en 0, igual que en MUI. */
export interface TableQueryParams {
  page: number;
  pageSize: number;
  filters: TableFilter[];
  sorting: TableSort[];
}

/* ------------------------------------------------------------------ */
/* Configuración de filtros (unión discriminada por `type`)            */
/* ------------------------------------------------------------------ */

export interface FilterFnContext<T> {
  row: T;
  /** Valor del accessor de la columna. */
  value: unknown;
  filter: TableFilter;
}

interface FilterConfigBase<T> {
  /** Reemplaza la comparación local. Solo se usa con `filterMode="client"`. */
  filterFn?: (context: FilterFnContext<T>) => boolean;
}

interface DebouncedFilterConfig {
  /** Espera antes de aplicar lo escrito. Por defecto, 350 ms. */
  debounceMs?: number;
}

export interface FilterOption {
  label: string;
  value: FilterPrimitive;
}

export interface TextFilterConfig<T> extends FilterConfigBase<T>, DebouncedFilterConfig {
  type: 'text';
  placeholder?: string;
  operator?: TextFilterOperator;
  /** Por defecto `false`: "ana" encuentra "Ana". */
  caseSensitive?: boolean;
  /** Por defecto `false`: "lopez" encuentra "López". */
  accentSensitive?: boolean;
}

export interface NumberFilterConfig<T> extends FilterConfigBase<T>, DebouncedFilterConfig {
  type: 'number';
  placeholder?: string;
  operator?: ComparisonFilterOperator;
  min?: number;
  max?: number;
  step?: number;
}

export interface NumberRangeFilterConfig<T> extends FilterConfigBase<T>, DebouncedFilterConfig {
  type: 'numberRange';
  fromPlaceholder?: string;
  toPlaceholder?: string;
  min?: number;
  max?: number;
  step?: number;
}

export interface SelectFilterConfig<T> extends FilterConfigBase<T> {
  type: 'select';
  options: readonly FilterOption[];
  /** Texto de la opción sin filtro. Por defecto, "Todos". */
  placeholder?: string;
}

export interface MultiSelectFilterConfig<T> extends FilterConfigBase<T>, DebouncedFilterConfig {
  type: 'multiSelect';
  options: readonly FilterOption[];
  placeholder?: string;
}

export interface BooleanFilterConfig<T> extends FilterConfigBase<T> {
  type: 'boolean';
  trueLabel?: string;
  falseLabel?: string;
  placeholder?: string;
}

export interface DateFilterConfig<T> extends FilterConfigBase<T>, DebouncedFilterConfig {
  type: 'date';
  operator?: ComparisonFilterOperator;
  /** `YYYY-MM-DD` */
  min?: string;
  /** `YYYY-MM-DD` */
  max?: string;
}

export interface DateRangeFilterConfig<T> extends FilterConfigBase<T>, DebouncedFilterConfig {
  type: 'dateRange';
  /** `YYYY-MM-DD` */
  min?: string;
  /** `YYYY-MM-DD` */
  max?: string;
}

export interface CustomFilterRenderContext {
  value: FilterValue | undefined;
  /** Aplica el valor de inmediato; el debounce, si hace falta, es del control personalizado. */
  onChange: (value: FilterValue | undefined) => void;
  onClear: () => void;
}

export interface CustomFilterConfig<T> extends FilterConfigBase<T> {
  type: 'custom';
  render: (context: CustomFilterRenderContext) => ReactNode;
  /** Si se omite: arreglo → `in`, `{ from, to }` → `between`, otro valor → `equals`. */
  operator?: FilterOperator;
  /** Texto del valor en los chips de filtros aplicados. */
  formatValue?: (value: FilterValue) => string;
}

export type ColumnFilterConfig<T> =
  | TextFilterConfig<T>
  | NumberFilterConfig<T>
  | NumberRangeFilterConfig<T>
  | SelectFilterConfig<T>
  | MultiSelectFilterConfig<T>
  | BooleanFilterConfig<T>
  | DateFilterConfig<T>
  | DateRangeFilterConfig<T>
  | CustomFilterConfig<T>;

export type FilterType = ColumnFilterConfig<unknown>['type'];

/* ------------------------------------------------------------------ */
/* Columnas                                                            */
/* ------------------------------------------------------------------ */

export interface CellContext<T> {
  row: T;
  rowId: RowId;
  /** Posición dentro de la página. Solo para presentación, nunca como identificador. */
  rowIndex: number;
  /** Valor crudo del accessor (`undefined` si la columna no tiene). */
  value: unknown;
  /** Valor como texto, después de `formatValue`. */
  formattedValue: string;
  /** Densidad actual, para adaptar el contenido (p. ej. avatares más pequeños en `compact`). */
  density: DataTableDensity;
  /** Proceso en curso de la fila, si `getRowState` lo informa. */
  rowState?: DataTableRowState;
}

export interface HeaderContext<T> {
  column: ColumnDef<T>;
  sortDirection: SortDirection | undefined;
}

interface ColumnDefBase<T> {
  id: string;
  /** Título. También se usa en chips, menú de columnas y etiquetas ARIA. */
  header: string;
  /** Ayuda que aparece al pasar sobre el título. */
  headerTooltip?: string;
  width?: number | string;
  minWidth?: number | string;
  maxWidth?: number | string;
  align?: 'left' | 'center' | 'right';
  /** Visibilidad inicial. Por defecto, `true`. */
  visible?: boolean;
  /** `false` impide ocultarla desde el menú de columnas. */
  hideable?: boolean;
  /** Oculta la columna en pantallas menores al breakpoint: deja en móvil solo lo prioritario. */
  hideBelow?: 'sm' | 'md' | 'lg';
  /** Mantiene la columna a la vista durante el scroll horizontal. */
  pinned?: 'left' | 'right';
  sortable?: boolean;
  /** Cómo interpretar el valor al ordenar localmente. Por defecto se deduce del tipo de dato. */
  sortType?: 'auto' | 'text' | 'number' | 'date';
  /** Comparador ascendente; la tabla lo invierte para el orden descendente. */
  sortComparator?: (a: T, b: T) => number;
  filter?: false | ColumnFilterConfig<T>;
  /** Sobrescribe `filterPlacement` de la tabla para esta columna. */
  filterPlacement?: FilterPlacement;
  /**
   * Participa en el buscador integrado (modo cliente) con su texto formateado.
   * Por defecto, `true` si la columna tiene accessor.
   */
  searchable?: boolean;
  formatValue?: (context: { value: unknown; row: T }) => string;
  renderCell?: (context: CellContext<T>) => ReactNode;
  /** Reemplaza el contenido del título; el control de orden se conserva. */
  renderHeader?: (context: HeaderContext<T>) => ReactNode;
  /** Corta el texto en una línea con puntos suspensivos. */
  truncate?: boolean;
  /**
   * `true`: muestra el valor completo. Función: contenido propio. `false`: nunca.
   * Si se omite, aparece solo cuando `truncate` realmente corta el texto.
   */
  tooltip?: boolean | ((context: CellContext<T>) => ReactNode);
}

/** Una columna lee una propiedad, calcula un valor, o no tiene valor (p. ej. acciones). */
type ColumnAccessor<T> =
  | { accessorKey: keyof T & string; accessorFn?: never }
  | { accessorKey?: never; accessorFn: (row: T) => unknown }
  | { accessorKey?: never; accessorFn?: never };

export type ColumnDef<T> = ColumnDefBase<T> & ColumnAccessor<T>;

export type ColumnVisibility = Record<string, boolean>;

/* ------------------------------------------------------------------ */
/* Cambios de datos y API imperativa                                   */
/* ------------------------------------------------------------------ */

/** Describe una operación sobre una fila. Se puede reaplicar con `applyRowChange`. */
export type RowChange<T> =
  | { type: 'replace'; id: RowId; row: T }
  | { type: 'update'; id: RowId; changes: Partial<T> }
  | { type: 'remove'; id: RowId }
  | { type: 'insert'; row: T };

export interface DataTableRef<T> {
  replaceRowTable: (id: RowId, row: T) => void;
  updateRowTable: (id: RowId, changes: Partial<T>) => void;
  removeRowTable: (id: RowId) => void;
  /** Inserta al inicio. Si el identificador ya existe, reemplaza esa fila. */
  insertRowTable: (row: T) => void;
  clearFilters: () => void;
  clearFilter: (columnId: string) => void;
  resetPagination: () => void;
  resetSorting: () => void;
  /** Restablece filtros, orden, paginación, selección, expansión y columnas. No toca los datos. */
  resetTable: () => void;
  getSelectedRows: () => T[];
}

/* ------------------------------------------------------------------ */
/* Contextos de los slots                                              */
/* ------------------------------------------------------------------ */

export interface RowContext<T> {
  row: T;
  rowId: RowId;
  rowIndex: number;
  /** Proceso en curso de la fila, si `getRowState` lo informa. */
  rowState?: DataTableRowState;
}

/**
 * Estado transitorio de una fila (guardar, sincronizar, recalcular…). Lo calcula el consumidor
 * desde cualquier fuente (estado local, React Query, Zustand); la tabla solo lo muestra.
 */
export interface DataTableRowState {
  /** Hay un proceso en curso: barra de progreso en la fila y `aria-busy`. */
  pending?: boolean;
  /** 0–100. Sin valor, la barra es indeterminada. */
  progress?: number;
  /** Qué está ocurriendo ("Sincronizando…"). Nombre accesible de la barra. */
  label?: string;
  /** Color de la barra. Por defecto, `primary`. */
  tone?: 'primary' | 'success' | 'warning' | 'error';
  /** Bloquea selección, clic y menú de acciones de esa fila mientras dure. */
  disabled?: boolean;
}

/** Preferencias visuales que la tabla puede guardar en el navegador. Nunca datos ni filtros. */
export interface DataTablePreferences {
  density?: DataTableDensity;
  columnVisibility?: ColumnVisibility;
}

export interface DataTableAddAction {
  id?: string;
  label: string;
  icon?: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  /** Por qué no se puede usar ahora; se muestra en el tooltip o en el menú. */
  disabledReason?: string;
}

export interface DataTableExportFormat {
  id: string;
  label: string;
}

export interface DataTableExportContext<T> {
  /** `id` del formato elegido; `undefined` si no se definieron formatos. */
  format: string | undefined;
  /**
   * `all`: todos los registros filtrados y ordenados (modo cliente).
   * `page`: solo la página recibida (modo servidor): exporta desde el backend con `query`.
   */
  scope: 'all' | 'page';
  rows: T[];
  /** Columnas visibles, en su orden (sin la de acciones). */
  columns: ColumnDef<T>[];
  query: TableQueryParams & { search: string };
}

export interface SelectionContext<T> {
  selectedRows: T[];
  selectedRowIds: RowId[];
  clearSelection: () => void;
}

export interface ToolbarContext<T> extends SelectionContext<T> {
  /** Total de registros tras filtrar; `null` si el servidor no lo informa. */
  totalRows: number | null;
  filters: TableFilter[];
  clearFilters: () => void;
  filtersVisible: boolean;
  toggleFilters: () => void;
  search: string;
  setSearch: (search: string) => void;
  density: DataTableDensity;
  setDensity: (density: DataTableDensity) => void;
}

export interface HeaderRenderContext<T> {
  columns: ColumnDef<T>[];
  sorting: TableSort[];
  toggleSort: (columnId: string) => void;
  /** Filas estándar del encabezado, para acompañarlas de otras. */
  defaultHeader: ReactNode;
}

export interface RowRenderContext<T> extends RowContext<T> {
  columns: ColumnDef<T>[];
  selected: boolean;
  disabled: boolean;
  expanded: boolean;
  /** Celdas estándar, listas para colocarse dentro de un `TableRow`. */
  cells: ReactNode;
}

export interface PaginationContext {
  page: number;
  pageSize: number;
  /** `null` si el servidor no informa el total. */
  totalRows: number | null;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
}

export interface EmptyStateContext {
  /** `true`: hay filtros o búsqueda sin coincidencias. `false`: no existen registros. */
  hasActiveFilters: boolean;
  /** Quita filtros y búsqueda. */
  clearFilters: () => void;
}

export interface ErrorStateContext {
  error: unknown;
  onRetry?: () => void;
}

export type DataTableRowProps = Omit<TableRowProps, 'children' | 'ref'>;

/* ------------------------------------------------------------------ */
/* Props públicas                                                      */
/* ------------------------------------------------------------------ */

export interface DataTableProps<T> {
  ref?: Ref<DataTableRef<T>>;
  /** Decláralas fuera del componente o memorízalas. */
  columns: ColumnDef<T>[];

  /* Datos */
  /** Datos controlados: el padre (o React Query) es la fuente de verdad. */
  data?: T[];
  /** Datos iniciales cuando la tabla administra su propio estado. */
  defaultData?: T[];
  /** Las operaciones por fila llegan aquí; `change` permite aplicarlas sobre otra fuente. */
  onDataChange?: (data: T[], change: RowChange<T>) => void;
  /** Por defecto usa `row.id`. */
  getRowId?: (row: T) => RowId;

  /* Paginación */
  enablePagination?: boolean;
  paginationMode?: DataTableMode;
  /** Tamaño INICIAL de página. Para controlarlo, usa `pageSize`. */
  rows?: number;
  /** Tamaño de página CONTROLADO. Requiere `onPageSizeChange`. */
  pageSize?: number;
  onPageSizeChange?: (pageSize: number) => void;
  /** Página inicial, base 0. */
  defaultPage?: number;
  /** Página controlada, base 0. */
  page?: number;
  onPageChange?: (page: number) => void;
  rowsPerPageOptions?: readonly (number | { label: string; value: number })[];
  /** Total de registros en el servidor. Se ignora con `paginationMode="client"`. */
  totalRows?: number;

  /* Filtros */
  enableFilters?: boolean;
  filterMode?: DataTableMode;
  filters?: TableFilter[];
  defaultFilters?: TableFilter[];
  onFiltersChange?: (filters: TableFilter[]) => void;
  /** Visibilidad del panel de filtros avanzados (los de encabezado siempre están a la vista). */
  filtersVisible?: boolean;
  defaultFiltersVisible?: boolean;
  onFiltersVisibleChange?: (visible: boolean) => void;
  /** Muestra un chip por cada filtro aplicado (y por la búsqueda), con «Limpiar todos». */
  showFilterChips?: boolean;
  /** Ubicación por defecto de los filtros de columna. Por defecto, `header`. */
  filterPlacement?: FilterPlacement;
  /** Por defecto, `smart`. */
  headerMode?: HeaderMode;

  /* Búsqueda */
  /** Buscador integrado en la toolbar. Se activa también al pasar `search` o `onSearchChange`. */
  enableSearch?: boolean;
  /** `client`: busca en el texto de las columnas `searchable`. `server`: solo notifica. Por defecto, `filterMode`. */
  searchMode?: DataTableMode;
  /** Texto aplicado, controlado. */
  search?: string;
  defaultSearch?: string;
  /** Recibe el texto después del debounce. */
  onSearchChange?: (search: string) => void;
  searchPlaceholder?: string;
  /** Por defecto, 350 ms. */
  searchDebounceMs?: number;

  /* Orden */
  enableSorting?: boolean;
  sortingMode?: DataTableMode;
  sorting?: TableSort[];
  defaultSorting?: TableSort[];
  onSortingChange?: (sorting: TableSort[]) => void;

  /* Selección */
  enableSelection?: boolean;
  selectionMode?: SelectionMode;
  selectedRowIds?: RowId[];
  defaultSelectedRowIds?: RowId[];
  onSelectionChange?: (selectedRowIds: RowId[], selectedRows: T[]) => void;
  isRowSelectable?: (row: T) => boolean;
  /** Conserva la selección al cambiar de página, filtros u orden. */
  keepSelection?: boolean;

  /* Columnas */
  enableColumnVisibility?: boolean;
  columnVisibility?: ColumnVisibility;
  defaultColumnVisibility?: ColumnVisibility;
  onColumnVisibilityChange?: (visibility: ColumnVisibility) => void;

  /* Preferencias del usuario */
  /**
   * Identificador estable y único de la tabla (p. ej. `users.list`). Necesario para guardar
   * preferencias en el navegador.
   */
  tableId?: string;
  /**
   * Guarda en `localStorage` la densidad y las columnas visibles elegidas, por `tableId`.
   * Solo preferencias visuales: nunca datos, filtros ni búsquedas.
   */
  persistPreferences?: boolean | { density?: boolean; columns?: boolean };

  /* Filas */
  isRowDisabled?: (row: T) => boolean;
  onRowClick?: (row: T) => void;
  /** Nombre legible de la fila para lectores de pantalla. Por defecto, su identificador. */
  getRowLabel?: (row: T) => string;
  getRowProps?: (context: RowContext<T>) => DataTableRowProps;
  /** Agrega una última columna con las acciones de cada fila. */
  rowActions?: (context: RowContext<T>) => ReactNode;
  /**
   * Alternativa declarativa a `rowActions`: la tabla muestra un botón de menú con estas
   * acciones. Decide aquí, según permisos, cuáles existen. Se ignora si hay `rowActions`.
   */
  getRowActions?: (context: RowContext<T>) => RowAction[];
  rowActionsHeader?: string;
  /**
   * Fija la columna de acciones a la derecha (`position: sticky`) para que siga a la vista al
   * desplazar horizontalmente. Por defecto, `true`.
   */
  stickyRowActions?: boolean;
  /** Proceso en curso por fila. Afecta solo a esa fila; la tabla sigue usable. */
  getRowState?: (row: T, rowId: RowId) => DataTableRowState | undefined;

  /* Filas expandibles */
  /** Por defecto se activa al definir `renderExpandedRow`. */
  enableExpandableRows?: boolean;
  renderExpandedRow?: (context: RowContext<T>) => ReactNode;
  isRowExpandable?: (row: T) => boolean;
  expandedRowIds?: RowId[];
  defaultExpandedRowIds?: RowId[];
  onExpandedRowsChange?: (expandedRowIds: RowId[]) => void;

  /* Estados */
  /** Sin filas muestra el skeleton; con filas, una barra de progreso sobre los datos actuales. */
  loading?: boolean;
  /** Actualización en segundo plano: solo barra de progreso, nunca skeleton. */
  refreshing?: boolean;
  /** Cualquier valor "truthy". Un texto se muestra tal cual; otros errores usan `errorMessage`. */
  error?: unknown;
  errorMessage?: string;
  onRetry?: () => void;
  emptyMessage?: string;
  /** Texto de apoyo cuando no existen registros. */
  emptyDescription?: string;
  /** Acción del estado sin registros (p. ej. «Nuevo usuario»). Respeta tú los permisos. */
  emptyAction?: ReactNode;
  noResultsMessage?: string;

  /* Apariencia */
  ariaLabel?: string;
  title?: ReactNode;
  /** Texto de apoyo bajo el título. */
  description?: ReactNode;
  /**
   * Botón «agregar» a la izquierda de la toolbar. Pásalo solo si el usuario tiene el permiso: sin
   * él, el botón no aparece.
   */
  onAdd?: () => void;
  /** Tooltip y nombre accesible del botón «agregar». Por defecto, «Agregar». */
  addLabel?: string;
  /**
   * Varias formas de crear (p. ej. «Agregar integrante» y «Nueva persona»): el «+» abre un menú.
   * Con una sola, equivale a `onAdd` pero admite estado deshabilitado con motivo. Tiene prioridad
   * sobre `onAdd`. Incluye solo las acciones que el permiso permite.
   */
  addActions?: DataTableAddAction[];
  toolbarActions?: ReactNode;
  /** Por defecto aparece solo si tiene algo que mostrar. */
  enableToolbar?: boolean;
  /** Densidad controlada. Con el selector activo, acompáñala de `onDensityChange`. */
  density?: DataTableDensity;
  /** Densidad inicial. Por defecto, `normal`. */
  defaultDensity?: DataTableDensity;
  onDensityChange?: (density: DataTableDensity) => void;
  /** Deja que el usuario elija la densidad desde la toolbar. */
  enableDensitySelector?: boolean;
  /** Botón «Exportar» en la toolbar. La tabla no genera archivos: entrega filas y consulta. */
  onExport?: (context: DataTableExportContext<T>) => void;
  /** Con dos o más formatos, el botón abre un menú. */
  exportFormats?: readonly DataTableExportFormat[];
  stickyHeader?: boolean;
  /** Alto máximo del área con scroll. Con `stickyHeader`, por defecto `70vh`. */
  maxHeight?: number | string;
  sx?: SxProps<Theme>;

  /* Slots */
  renderToolbar?: (context: ToolbarContext<T>) => ReactNode;
  renderBulkActions?: (context: SelectionContext<T>) => ReactNode;
  /** Debe devolver filas de encabezado (`TableRow`). */
  renderHeader?: (context: HeaderRenderContext<T>) => ReactNode;
  /** Debe devolver un `TableRow`. */
  renderRow?: (context: RowRenderContext<T>) => ReactNode;
  renderPagination?: (context: PaginationContext) => ReactNode;
  renderEmptyState?: (context: EmptyStateContext) => ReactNode;
  renderErrorState?: (context: ErrorStateContext) => ReactNode;
  renderLoadingState?: () => ReactNode;
}
