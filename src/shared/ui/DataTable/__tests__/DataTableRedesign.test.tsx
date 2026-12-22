import { StrictMode, useState, type ReactNode } from 'react';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { alexiaTokens } from '@shared/theme';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DataTable } from '../DataTable';
import { extractSearchFilter } from '../utils/filter.utils';
import type { DataTableProps, TableFilter, TableSort } from '../types/dataTable.types';
import { columns, createPeople, getNames, people, type Person } from './fixtures';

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

const smart = { headerMode: 'smart' } as const;
const headerRows = () => within(screen.getAllByRole('rowgroup')[0]).getAllByRole('row');

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(console, 'error').mockImplementation((...args) => {
    throw new Error(`console.error inesperado: ${args.map(String).join(' ')}`);
  });
});
afterEach(() => vi.restoreAllMocks());

describe('encabezado de una sola fila', () => {
  it('modo default: títulos con orden y los filtros en el panel, sin segunda fila', () => {
    renderTable();
    expect(headerRows()).toHaveLength(1);
    expect(screen.getAllByRole('columnheader').map((th) => th.textContent)).toEqual(['Nombre', 'Edad', 'Rol', 'Activo']);
    expect(screen.getByRole('group', { name: 'Filtros avanzados' })).toContainElement(
      screen.getByLabelText('Filtrar Nombre'),
    );
  });

  it('modo smart: el nombre de la columna es el placeholder y conserva el nombre accesible', () => {
    renderTable(smart);
    expect(headerRows()).toHaveLength(1);
    expect(screen.queryByRole('group', { name: 'Filtros avanzados' })).not.toBeInTheDocument();
    const nameHeader = screen.getByRole('columnheader', { name: /Nombre/ });
    expect(within(nameHeader).getByLabelText('Filtrar Nombre')).toHaveAttribute('placeholder', 'Nombre');
    // El select sin valor se lee como el título de su columna.
    expect(within(screen.getByRole('columnheader', { name: /Rol/ })).getByRole('combobox')).toHaveTextContent('Rol');
  });

  it('modo smart: filtra desde el encabezado y se limpia con su botón', async () => {
    const user = userEvent.setup();
    renderTable(smart);
    await user.type(screen.getByLabelText('Filtrar Nombre'), 'lopez');
    await waitFor(() => expect(getNames()).toEqual(['Álvaro López', 'Carlos Lopez']));
    await user.click(screen.getByRole('button', { name: 'Limpiar filtro Nombre' }));
    expect(getNames()).toHaveLength(4);
    expect(screen.getByLabelText('Filtrar Nombre')).toHaveValue('');
  });

  it('modo smart: los rangos se editan en una ventana anclada al encabezado', async () => {
    const user = userEvent.setup();
    renderTable(smart);
    await user.click(screen.getByRole('button', { name: 'Filtrar Edad' }));
    const dialog = await screen.findByRole('dialog', { name: 'Filtro Edad' });
    await user.type(within(dialog).getByLabelText('Filtrar Edad hasta'), '10');
    // La ventana abierta oculta el resto a los lectores de pantalla: se cierra antes de revisar.
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitFor(() => expect(getNames()).toEqual(['Diana Ruiz']));
    // Con valor, el encabezado muestra lo aplicado y ofrece quitarlo.
    await user.click(await screen.findByRole('button', { name: 'Limpiar filtro Edad' }));
    expect(getNames()).toHaveLength(4);
  });

  it('modo smart: el orden sigue disponible con su propio botón', async () => {
    const user = userEvent.setup();
    renderTable(smart);
    const header = screen.getByRole('columnheader', { name: /Edad/ });
    await user.click(within(header).getByRole('button', { name: 'Ordenar por Edad' }));
    expect(header).toHaveAttribute('aria-sort', 'ascending');
    expect(getNames(1)).toEqual(['9', '25', '40', '']);
  });
});

describe('limpiar filtros', () => {
  it('se deshabilita sin filtros y cuenta las columnas filtradas', () => {
    const { unmount } = renderTable(smart);
    expect(screen.getByRole('button', { name: 'Limpiar filtros (sin filtros aplicados)' })).toBeDisabled();
    unmount();

    renderTable({
      ...smart,
      defaultFilters: [
        { columnId: 'name', type: 'text', operator: 'contains', value: 'lopez' },
        { columnId: 'role', type: 'select', operator: 'equals', value: 'admin' },
      ],
    });
    const button = screen.getByRole('button', { name: 'Limpiar filtros (2 columnas filtradas)' });
    expect(button).toBeEnabled();
    expect(within(button).getByText('2')).toBeInTheDocument();
  });

  it('borra solo los filtros: vuelve a la página 1 y conserva orden y búsqueda', async () => {
    const user = userEvent.setup();
    const onSortingChange = vi.fn();
    const onSearchChange = vi.fn();
    function Harness() {
      const [filters, setFilters] = useState<TableFilter[]>([
        { columnId: 'age', type: 'numberRange', operator: 'between', value: { from: 1, to: 30 } },
      ]);
      const [page, setPage] = useState(1);
      const [sorting] = useState<TableSort[]>([{ columnId: 'age', direction: 'desc' }]);
      return (
        <DataTable<Person>
          {...smart}
          columns={columns}
          data={createPeople(40)}
          filters={filters}
          onFiltersChange={setFilters}
          page={page}
          onPageChange={setPage}
          rows={10}
          sorting={sorting}
          onSortingChange={onSortingChange}
          search="Persona"
          onSearchChange={onSearchChange}
        />
      );
    }
    render(<Harness />, { wrapper: Providers });
    expect(screen.getByText('Mostrando 11 – 20 de 30 registros')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^Limpiar filtros \(1/ }));
    expect(screen.getByText('Mostrando 1 – 10 de 40 registros')).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /Edad/ })).toHaveAttribute('aria-sort', 'descending');
    expect(onSortingChange).not.toHaveBeenCalled();
    expect(onSearchChange).not.toHaveBeenCalled();
    expect(screen.getByRole('textbox', { name: 'Buscar en la tabla' })).toHaveValue('Persona');
  });
});

describe('toolbar', () => {
  it('muestra «agregar» solo si el módulo lo configura', async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();
    const { unmount } = renderTable(smart);
    expect(screen.queryByRole('button', { name: 'Agregar' })).not.toBeInTheDocument();
    unmount();

    renderTable({ ...smart, onAdd, addLabel: 'Nueva persona' });
    await user.click(screen.getByRole('button', { name: 'Nueva persona' }));
    expect(onAdd).toHaveBeenCalledOnce();
  });

  it('exporta a Excel con su icono y un nombre accesible', async () => {
    const user = userEvent.setup();
    const onExport = vi.fn();
    renderTable({ ...smart, onExport, exportFormats: [{ id: 'xlsx', label: 'Excel' }] });
    const button = screen.getByRole('button', { name: 'Exportar como Excel' });
    expect(button.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    await user.click(button);
    expect(onExport).toHaveBeenCalledWith(expect.objectContaining({ format: 'xlsx' }));
  });

  it('agrupa columnas y densidad en un solo menú de configuración', async () => {
    const user = userEvent.setup();
    renderTable({ ...smart, enableColumnVisibility: true, enableDensitySelector: true });
    expect(screen.queryByRole('button', { name: /Densidad de filas/ })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Elegir columnas visibles' }));
    await user.click(await screen.findByRole('menuitemradio', { name: 'Compacta' }));
    expect(screen.getByRole('menuitemradio', { name: 'Compacta' })).toHaveAttribute('aria-checked', 'true');
  });
});

describe('columna de acciones', () => {
  it('queda fija a la derecha en encabezado y filas, con su menú', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    renderTable({
      ...smart,
      rowActionsHeader: 'Opciones',
      getRowLabel: (row) => row.name,
      getRowActions: () => [{ label: 'Editar', onClick }],
    });
    const header = screen.getByRole('columnheader', { name: 'Opciones' });
    expect(header).toHaveAttribute('data-pinned', 'right');
    const [firstRow] = within(screen.getAllByRole('rowgroup')[1]).getAllByRole('row');
    const cells = within(firstRow).getAllByRole('cell');
    expect(cells.at(-1)).toHaveAttribute('data-pinned', 'right');
    expect(cells.at(-1)?.className).toContain('DataTable-pinEdgeRight');

    await user.click(within(firstRow).getByRole('button', { name: 'Acciones de Álvaro López' }));
    await user.click(await screen.findByRole('menuitem', { name: 'Editar' }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('stickyRowActions={false} la deja desplazarse con el resto', () => {
    renderTable({ stickyRowActions: false, getRowActions: () => [{ label: 'Editar', onClick: vi.fn() }] });
    expect(screen.getByRole('columnheader', { name: 'Acciones' })).not.toHaveAttribute('data-pinned');
  });

  it('el contenedor publica si hay contenido oculto para mostrar la sombra', () => {
    renderTable({ getRowActions: () => [{ label: 'Editar', onClick: vi.fn() }] });
    const container = screen.getByRole('table').parentElement;
    expect(container).toHaveAttribute('data-overflow-left', 'false');
    expect(container).toHaveAttribute('data-overflow-right');
  });
});

describe('paginación', () => {
  it('muestra el rango, resalta la página actual y navega por número', async () => {
    const user = userEvent.setup();
    renderTable({ ...smart, data: createPeople(25), rows: 10 });
    expect(screen.getByText('Mostrando 1 – 10 de 25 registros')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Página actual, 1' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: 'Ir a la página anterior' })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'Ir a la página 3' }));
    expect(screen.getByText('Mostrando 21 – 25 de 25 registros')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ir a la página siguiente' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Ir a la última página' })).toBeDisabled();
  });

  it('cambia las filas por página y vuelve a la primera', async () => {
    const user = userEvent.setup();
    renderTable({ ...smart, data: createPeople(30), rows: 10, defaultPage: 2 });
    await user.click(screen.getByRole('combobox', { name: /Filas por página/ }));
    await user.click(await screen.findByRole('option', { name: '25' }));
    expect(screen.getByText('Mostrando 1 – 25 de 30 registros')).toBeInTheDocument();
  });

  it('sin registros lo dice sin rangos vacíos', () => {
    renderTable({ ...smart, data: [] });
    expect(screen.getByText('Sin registros')).toBeInTheDocument();
  });
});

describe('varias formas de agregar', () => {
  it('con varias acciones el «+» abre un menú y respeta las deshabilitadas', async () => {
    const user = userEvent.setup();
    const add = vi.fn();
    const create = vi.fn();
    renderTable({
      ...smart,
      addLabel: 'Agregar integrante',
      addActions: [
        { label: 'Agregar integrante', onClick: add, disabled: true, disabledReason: 'Grupo inactivo' },
        { label: 'Nueva persona', onClick: create },
      ],
    });
    await user.click(screen.getByRole('button', { name: 'Agregar integrante' }));
    expect(await screen.findByRole('menuitem', { name: /Agregar integrante/ })).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByText('Grupo inactivo')).toBeInTheDocument();
    await user.click(screen.getByRole('menuitem', { name: 'Nueva persona' }));
    expect(create).toHaveBeenCalledOnce();
    expect(add).not.toHaveBeenCalled();
  });

  it('con una sola acción deshabilitada, el botón también lo está', () => {
    renderTable({ ...smart, addActions: [{ label: 'Delegar administración', onClick: vi.fn(), disabled: true }] });
    expect(screen.getByRole('button', { name: 'Delegar administración' })).toBeDisabled();
  });
});

describe('extractSearchFilter', () => {
  it('separa la búsqueda de una columna del resto de filtros', () => {
    const filters: TableFilter[] = [
      { columnId: 'name', type: 'text', operator: 'contains', value: 'ana' },
      { columnId: 'status', type: 'select', operator: 'equals', value: 'active' },
    ];
    expect(extractSearchFilter(filters, 'name')).toEqual({ search: 'ana', filters: [filters[1]] });
    expect(extractSearchFilter([], 'name')).toEqual({ search: '', filters: [] });
  });
});
