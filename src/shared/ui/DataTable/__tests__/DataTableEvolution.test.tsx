import { StrictMode, useState, type ReactNode } from 'react';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { alexiaTokens } from '@shared/theme';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DataTable } from '../DataTable';
import { PREFERENCES_KEY_PREFIX } from '../hooks/useTablePreferences';
import type { ColumnDef, DataTableProps, DataTableRowState, RowId, TableFilter } from '../types/dataTable.types';
import { columns, createPeople, getNames, people, type Person } from './fixtures';

/** El menú de acciones lee tokens de Alexia del tema (`theme.alexia`). */
const theme = createTheme({ alexia: alexiaTokens });
function Providers({ children }: { children: ReactNode }) {
  return (
    <StrictMode>
      <ThemeProvider theme={theme}>{children}</ThemeProvider>
    </StrictMode>
  );
}

const renderTable = (props: Partial<DataTableProps<Person>> = {}) =>
  render(<DataTable<Person> columns={columns} data={people} {...props} />, { wrapper: Providers });

const bodyRows = () => within(screen.getAllByRole('rowgroup')[1]).getAllByRole('row');

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(console, 'error').mockImplementation((...args) => {
    throw new Error(`console.error inesperado: ${args.map(String).join(' ')}`);
  });
});
afterEach(() => vi.restoreAllMocks());

describe('compatibilidad', () => {
  it('una tabla con solo columnas y datos no muestra toolbar ni controles nuevos', () => {
    const plain: ColumnDef<Person>[] = [
      { id: 'name', accessorKey: 'name', header: 'Nombre' },
      { id: 'age', accessorKey: 'age', header: 'Edad' },
    ];
    renderTable({ columns: plain, enablePagination: false });
    expect(getNames()).toHaveLength(4);
    expect(screen.queryByText('4 registros')).not.toBeInTheDocument();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Densidad/ })).not.toBeInTheDocument();
  });
});

describe('búsqueda integrada', () => {
  it('busca en modo cliente sin distinguir acentos, con chip y «Limpiar todos»', async () => {
    const user = userEvent.setup();
    renderTable({ enableSearch: true, searchDebounceMs: 0, showFilterChips: true });

    await user.type(screen.getByRole('textbox', { name: 'Buscar en la tabla' }), 'lopez');
    await waitFor(() => expect(getNames()).toEqual(['Álvaro López', 'Carlos Lopez']));
    expect(screen.getByText('Búsqueda: lopez')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Filtrar Nombre'), 'car');
    await waitFor(() => expect(getNames()).toEqual(['Carlos Lopez']));

    await user.click(screen.getByRole('button', { name: 'Limpiar todos' }));
    await waitFor(() => expect(getNames()).toHaveLength(4));
    expect(screen.getByRole('textbox', { name: 'Buscar en la tabla' })).toHaveValue('');
  });

  it('en modo servidor solo notifica y vuelve a la primera página controlada', async () => {
    const user = userEvent.setup();
    const onSearchChange = vi.fn();
    const onPageChange = vi.fn();
    renderTable({
      data: people.slice(0, 2),
      paginationMode: 'server',
      filterMode: 'server',
      totalRows: 40,
      page: 3,
      pageSize: 2,
      onPageSizeChange: vi.fn(),
      onPageChange,
      onSearchChange,
      searchDebounceMs: 0,
    });

    await user.type(screen.getByRole('textbox', { name: 'Buscar en la tabla' }), 'zz{Enter}');
    await waitFor(() => expect(onSearchChange).toHaveBeenLastCalledWith('zz'));
    expect(onPageChange).toHaveBeenCalledWith(0);
    // No filtra localmente la página recibida.
    expect(getNames()).toHaveLength(2);
  });
});

describe('ubicación de los filtros', () => {
  it('cada filtro aparece una sola vez: encabezado, toolbar o panel avanzado', async () => {
    const user = userEvent.setup();
    const placed: ColumnDef<Person>[] = columns.map((column) =>
      column.id === 'role'
        ? { ...column, filterPlacement: 'toolbar' }
        : column.id === 'active'
          ? { ...column, filterPlacement: 'panel' }
          : column,
    );
    renderTable({ columns: placed, defaultFiltersVisible: false });

    // Rápido, en la toolbar y siempre a la vista.
    expect(screen.getAllByRole('combobox', { name: 'Filtrar Rol' })).toHaveLength(1);
    // Avanzado: oculto hasta abrir el panel.
    expect(screen.queryByRole('combobox', { name: 'Filtrar Activo' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Mostrar filtros' }));
    const panel = await screen.findByRole('group', { name: 'Filtros avanzados' });
    expect(within(panel).getByRole('combobox', { name: 'Filtrar Activo' })).toBeInTheDocument();
    expect(screen.getAllByRole('combobox', { name: 'Filtrar Activo' })).toHaveLength(1);
    // El de texto sigue en el encabezado, una sola vez.
    expect(screen.getAllByLabelText('Filtrar Nombre', { selector: 'input' })).toHaveLength(1);
  });
});

describe('densidad y columnas', () => {
  it('guarda la densidad elegida por tableId y la recupera al volver', async () => {
    const user = userEvent.setup();
    const { unmount } = renderTable({ tableId: 'people', persistPreferences: true, enableDensitySelector: true });

    await user.click(screen.getByRole('button', { name: 'Densidad de filas (estándar)' }));
    await user.click(screen.getByRole('menuitemradio', { name: 'Compacta' }));
    expect(JSON.parse(localStorage.getItem(`${PREFERENCES_KEY_PREFIX}people`) ?? '{}')).toEqual({ density: 'compact' });
    unmount();

    renderTable({ tableId: 'people', persistPreferences: true, enableDensitySelector: true });
    expect(screen.getByRole('button', { name: 'Densidad de filas (compacta)' })).toBeInTheDocument();
  });

  it('sin persistPreferences no escribe en el almacenamiento', async () => {
    const user = userEvent.setup();
    renderTable({ tableId: 'people', enableDensitySelector: true });
    await user.click(screen.getByRole('button', { name: /Densidad de filas/ }));
    await user.click(screen.getByRole('menuitemradio', { name: 'Cómoda' }));
    expect(localStorage.length).toBe(0);
    expect(screen.getByRole('button', { name: 'Densidad de filas (cómoda)' })).toBeInTheDocument();
  });

  it('guarda las columnas visibles, ignora lo inválido y permite restablecer', async () => {
    const user = userEvent.setup();
    localStorage.setItem(
      `${PREFERENCES_KEY_PREFIX}people`,
      JSON.stringify({ columnVisibility: { age: false, unknown: false, role: 'no' }, density: 'gigante' }),
    );
    renderTable({ tableId: 'people', persistPreferences: true, enableColumnVisibility: true });
    expect(screen.queryByRole('columnheader', { name: 'Edad' })).not.toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Rol' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Elegir columnas visibles' }));
    await user.click(screen.getByRole('menuitem', { name: 'Restablecer columnas' }));
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.getByRole('columnheader', { name: 'Edad' })).toBeInTheDocument());
    expect(JSON.parse(localStorage.getItem(`${PREFERENCES_KEY_PREFIX}people`) ?? '{}').columnVisibility).toEqual({});
  });
});

describe('progreso por fila', () => {
  it('muestra la barra solo en la fila en proceso y bloquea su menú', async () => {
    const user = userEvent.setup();
    const onEdit = vi.fn();

    function Harness() {
      const [states, setStates] = useState<Record<RowId, DataTableRowState>>({
        p2: { pending: true, progress: 40, label: 'Sincronizando', disabled: true },
      });
      return (
        <>
          <button type="button" onClick={() => setStates({})}>
            Terminar
          </button>
          <DataTable<Person>
            columns={columns}
            data={people}
            getRowLabel={(row) => row.name}
            getRowState={(_, rowId) => states[rowId]}
            getRowActions={({ row }) => [{ id: 'edit', label: 'Editar', onClick: () => onEdit(row.id) }]}
          />
        </>
      );
    }
    render(<Harness />, { wrapper: Providers });

    const bar = screen.getByRole('progressbar', { name: 'Sincronizando: beatriz Cruz' });
    expect(bar).toHaveAttribute('aria-valuenow', '40');
    expect(bodyRows()[1]).toHaveAttribute('aria-busy', 'true');
    expect(bodyRows()[0]).not.toHaveAttribute('aria-busy');
    expect(screen.getByRole('button', { name: 'Acciones de beatriz Cruz' })).toBeDisabled();

    // El resto de la tabla sigue usable.
    await user.click(screen.getByRole('button', { name: 'Acciones de Álvaro López' }));
    await user.click(screen.getByRole('menuitem', { name: 'Editar' }));
    expect(onEdit).toHaveBeenCalledWith('p1');

    await user.click(screen.getByRole('button', { name: 'Terminar' }));
    expect(screen.queryByRole('progressbar', { name: /Sincronizando/ })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Acciones de beatriz Cruz' })).toBeEnabled();
  });
});

describe('acciones por fila', () => {
  it('oculta las no visibles, separa las destructivas y confirma antes de ejecutar', async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();
    renderTable({
      data: people.slice(0, 1),
      getRowLabel: (row) => row.name,
      getRowActions: () => [
        { id: 'view', label: 'Ver', onClick: vi.fn() },
        { id: 'secret', label: 'Sin permiso', visible: false, onClick: vi.fn() },
        { id: 'blocked', label: 'Bloqueada', disabled: true, tooltip: 'No disponible', onClick: vi.fn() },
        {
          id: 'delete',
          label: 'Eliminar',
          variant: 'destructive',
          confirm: { title: 'Eliminar persona', message: 'No se puede deshacer.' },
          onClick: onDelete,
        },
      ],
    });

    await user.click(screen.getByRole('button', { name: 'Acciones de Álvaro López' }));
    const menu = screen.getByRole('menu');
    expect(within(menu).getAllByRole('menuitem').map((item) => item.textContent)).toEqual(['Ver', 'Bloqueada', 'Eliminar']);
    expect(within(menu).getByRole('separator')).toBeInTheDocument();
    expect(within(menu).getByRole('menuitem', { name: 'Bloqueada' })).toHaveAttribute('aria-disabled', 'true');

    await user.click(within(menu).getByRole('menuitem', { name: 'Eliminar' }));
    expect(onDelete).not.toHaveBeenCalled();
    const dialog = await screen.findByRole('dialog', { name: 'Eliminar persona' });
    await user.click(within(dialog).getByRole('button', { name: 'Eliminar' }));
    expect(onDelete).toHaveBeenCalledTimes(1);
  });
});

describe('paginación controlada', () => {
  it('no duplica el estado: la página la decide el padre', async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    renderTable({
      data: createPeople(5),
      paginationMode: 'server',
      totalRows: 25,
      page: 0,
      pageSize: 5,
      onPageSizeChange: vi.fn(),
      onPageChange,
    });

    expect(screen.getByText('Mostrando 1 – 5 de 25 registros')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Ir a la última página' }));
    expect(onPageChange).toHaveBeenCalledWith(4);
    // Sin que el padre cambie `page`, la tabla no se mueve.
    expect(screen.getByText('Mostrando 1 – 5 de 25 registros')).toBeInTheDocument();
  });
});

describe('estados', () => {
  it('sin registros ofrece la acción indicada', () => {
    renderTable({ data: [], emptyMessage: 'Aún no hay personas', emptyAction: <button type="button">Nueva persona</button> });
    expect(screen.getByText('Aún no hay personas')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Nueva persona' })).toBeInTheDocument();
  });

  it('sin resultados por búsqueda permite limpiar filtros y búsqueda', async () => {
    const user = userEvent.setup();
    renderTable({ defaultSearch: 'nadie', enableSearch: true });
    expect(screen.getByText('No hay resultados para los filtros aplicados')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Quitar filtros' }));
    expect(getNames()).toHaveLength(4);
  });

  it('el error con datos previos no muestra detalles técnicos y permite reintentar', async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    renderTable({ error: new Error('SELECT * FROM users failed'), onRetry });
    expect(screen.queryByText(/SELECT/)).not.toBeInTheDocument();
    expect(screen.getByText('No se pudo cargar la información.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(getNames()).toHaveLength(4);
  });

  it('al refrescar conserva las filas y solo muestra el indicador', () => {
    renderTable({ refreshing: true });
    expect(screen.getByRole('progressbar', { name: 'Cargando información' })).toBeInTheDocument();
    expect(getNames()).toHaveLength(4);
  });
});

describe('exportación', () => {
  it('entrega todas las filas filtradas en cliente y la consulta aplicada', async () => {
    const user = userEvent.setup();
    const onExport = vi.fn();
    const filters: TableFilter[] = [{ columnId: 'active', type: 'boolean', operator: 'equals', value: true }];
    renderTable({ rows: 2, defaultFilters: filters, onExport, exportFormats: [{ id: 'csv', label: 'CSV' }] });

    await user.click(screen.getByRole('button', { name: 'Exportar como CSV' }));
    const [context] = onExport.mock.calls[0] as [Parameters<NonNullable<DataTableProps<Person>['onExport']>>[0]];
    expect(context.format).toBe('csv');
    expect(context.scope).toBe('all');
    expect(context.rows.map((row) => row.id)).toEqual(['p1', 'p3', 'p4']);
    expect(context.query.filters).toEqual(filters);
  });
});
