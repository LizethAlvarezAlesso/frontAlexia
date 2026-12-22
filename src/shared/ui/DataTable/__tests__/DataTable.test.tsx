import { createRef, StrictMode, useState } from 'react';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DataTable } from '../DataTable';
import type { ColumnDef, DataTableProps, DataTableRef, RowId, TableFilter } from '../types/dataTable.types';
import { columns, createPeople, getNames, people, type Person } from './fixtures';

const renderTable = (props: Partial<DataTableProps<Person>> = {}) =>
  render(<DataTable<Person> columns={columns} data={people} {...props} />, { wrapper: StrictMode });

const nameFilter = (value: string): TableFilter => ({ columnId: 'name', type: 'text', operator: 'contains', value });
const filterInput = (label: string) => screen.getByLabelText(`Filtrar ${label}`);

async function chooseOption(user: ReturnType<typeof userEvent.setup>, label: string, option: string) {
  await user.click(screen.getByRole('combobox', { name: `Filtrar ${label}` }));
  await user.click(await screen.findByRole('option', { name: option }));
}

beforeEach(() => {
  // Cualquier aviso de React o MUI (keys, props inválidas, rangos) hace fallar la prueba.
  vi.spyOn(console, 'error').mockImplementation((...args) => {
    throw new Error(`console.error inesperado: ${args.map(String).join(' ')}`);
  });
});
afterEach(() => vi.restoreAllMocks());

describe('columnas', () => {
  it('pinta encabezados y datos con accessor, función, formato y render propio', () => {
    const custom: ColumnDef<Person>[] = [
      { id: 'name', accessorKey: 'name', header: 'Nombre' },
      { id: 'initial', accessorFn: (row) => row.name[0], header: 'Inicial' },
      { id: 'age', accessorKey: 'age', header: 'Edad', formatValue: ({ value }) => (value === null ? '—' : `${value} años`) },
      { id: 'status', header: 'Estado', renderCell: ({ row }) => <b>{row.active ? 'Activo' : 'Inactivo'}</b> },
      { id: 'hidden', accessorKey: 'role', header: 'Oculta', visible: false },
    ];
    renderTable({ columns: custom });

    expect(screen.getAllByRole('columnheader').map((th) => th.textContent)).toEqual(['Nombre', 'Inicial', 'Edad', 'Estado']);
    expect(getNames(1)).toEqual(['Á', 'b', 'C', 'D']);
    expect(getNames(2)).toEqual(['40 años', '25 años', '—', '9 años']);
    expect(getNames(3)).toEqual(['Activo', 'Inactivo', 'Activo', 'Activo']);
  });

  it('permite ocultar columnas desde el menú', async () => {
    const user = userEvent.setup();
    renderTable({ enableColumnVisibility: true });
    await user.click(screen.getByRole('button', { name: 'Elegir columnas visibles' }));
    await user.click(screen.getByRole('menuitemcheckbox', { name: 'Edad' }));
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('columnheader', { name: 'Edad' })).not.toBeInTheDocument());
  });

  it('coloca las columnas fijas en los extremos', () => {
    renderTable({
      columns: [
        { id: 'age', accessorKey: 'age', header: 'Edad', pinned: 'right' },
        { id: 'role', accessorKey: 'role', header: 'Rol' },
        { id: 'name', accessorKey: 'name', header: 'Nombre', pinned: 'left' },
      ],
    });
    const headers = screen.getAllByRole('columnheader');
    expect(headers.map((th) => th.textContent)).toEqual(['Nombre', 'Rol', 'Edad']);
    expect(headers[0]).toHaveStyle({ position: 'sticky' });
  });
});

describe('filtros', () => {
  it('filtra por texto sin distinguir acentos y vuelve a la primera página', async () => {
    const user = userEvent.setup();
    renderTable({ rows: 1, defaultPage: 2 });
    expect(getNames()).toEqual(['Carlos Lopez']);
    await user.type(filterInput('Nombre'), 'lopez');
    await waitFor(() => expect(getNames()).toEqual(['Álvaro López']));
    expect(screen.getByText('Mostrando 1 – 1 de 2 registros')).toBeInTheDocument();
  });

  it('combina varios filtros', async () => {
    const user = userEvent.setup();
    renderTable();
    await chooseOption(user, 'Rol', 'Consulta');
    expect(getNames()).toEqual(['Carlos Lopez', 'Diana Ruiz']);
    await user.type(filterInput('Edad hasta'), '10');
    await waitFor(() => expect(getNames()).toEqual(['Diana Ruiz']));
  });

  it('filtra por booleanos, incluido false', async () => {
    const user = userEvent.setup();
    renderTable();
    await chooseOption(user, 'Activo', 'No');
    expect(getNames()).toEqual(['beatriz Cruz']);
  });

  it('elimina un filtro desde su control, desde el chip y todos desde el toolbar', async () => {
    const user = userEvent.setup();
    const defaultFilters: TableFilter[] = [
      nameFilter('lopez'),
      { columnId: 'role', type: 'select', operator: 'equals', value: 'admin' },
    ];
    const { unmount } = renderTable({ defaultFilters, showFilterChips: true });
    expect(getNames()).toEqual(['Álvaro López']);

    expect(screen.getByText('Rol: Administrador')).toBeInTheDocument();
    await user.click(screen.getByTitle('Quitar filtro Rol'));
    expect(getNames()).toEqual(['Álvaro López', 'Carlos Lopez']);

    await user.click(screen.getByRole('button', { name: 'Limpiar filtro Nombre' }));
    expect(getNames()).toHaveLength(4);
    expect(filterInput('Nombre')).toHaveValue('');
    unmount();

    renderTable({ defaultFilters });
    await user.click(screen.getByRole('button', { name: /^Limpiar filtros/ }));
    expect(getNames()).toHaveLength(4);
    expect(filterInput('Nombre')).toHaveValue('');
  });

  it('ocultar los filtros conserva sus valores', async () => {
    const user = userEvent.setup();
    renderTable({ defaultFilters: [nameFilter('lopez')] });
    await user.click(screen.getByRole('button', { name: 'Ocultar filtros (1 activos)' }));
    await waitFor(() => expect(filterInput('Nombre')).not.toBeVisible());
    expect(getNames()).toEqual(['Álvaro López', 'Carlos Lopez']);
    await user.click(screen.getByRole('button', { name: 'Mostrar filtros (1 activos)' }));
    expect(filterInput('Nombre')).toBeVisible();
    expect(filterInput('Nombre')).toHaveValue('lopez');
  });

  it('agrupa las selecciones múltiples y admite filtros personalizados', async () => {
    const user = userEvent.setup();
    const onFiltersChange = vi.fn();
    renderTable({
      onFiltersChange,
      columns: [
        { id: 'name', accessorKey: 'name', header: 'Nombre' },
        {
          id: 'role',
          accessorKey: 'role',
          header: 'Rol',
          filter: {
            type: 'multiSelect',
            debounceMs: 150,
            options: [
              { label: 'Administrador', value: 'admin' },
              { label: 'Editor', value: 'editor' },
            ],
          },
        },
        {
          id: 'adult',
          accessorKey: 'age',
          header: 'Mayor',
          filter: {
            type: 'custom',
            filterFn: ({ value }) => typeof value === 'number' && value >= 30,
            render: ({ value, onChange, onClear }) => (
              <button onClick={() => (value ? onClear() : onChange(true))}>Solo mayores de 30</button>
            ),
          },
        },
      ],
    });

    await user.click(screen.getByRole('combobox', { name: 'Filtrar Rol' }));
    await user.click(screen.getByRole('option', { name: 'Administrador' }));
    await user.click(screen.getByRole('option', { name: 'Editor' }));
    await user.keyboard('{Escape}');
    await waitFor(() => expect(onFiltersChange).toHaveBeenCalled());
    expect(onFiltersChange).toHaveBeenLastCalledWith([
      { columnId: 'role', type: 'multiSelect', operator: 'in', value: ['admin', 'editor'] },
    ]);

    const customControl = await screen.findByRole('button', { name: 'Solo mayores de 30' });
    await user.click(customControl);
    expect(getNames()).toEqual(['Álvaro López']);
    await user.click(customControl);
    expect(getNames()).toEqual(['Álvaro López', 'beatriz Cruz']);
  });

  describe('debounce', () => {
    beforeEach(() => void vi.useFakeTimers());
    afterEach(() => void vi.useRealTimers());

    const debouncedColumns: ColumnDef<Person>[] = [
      { id: 'name', accessorKey: 'name', header: 'Nombre', filter: { type: 'text', debounceMs: 300 } },
    ];
    const type = (value: string) => fireEvent.change(filterInput('Nombre'), { target: { value } });
    const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms));

    it('notifica una sola vez tras la pausa, e ignora espacios finales', () => {
      const onFiltersChange = vi.fn();
      renderTable({ columns: debouncedColumns, onFiltersChange });
      type('l');
      advance(200);
      type('lo');
      advance(299);
      expect(onFiltersChange).not.toHaveBeenCalled();
      advance(1);
      expect(onFiltersChange).toHaveBeenCalledExactlyOnceWith([nameFilter('lo')]);
      type('lo ');
      advance(1000);
      expect(onFiltersChange).toHaveBeenCalledTimes(1);
      expect(filterInput('Nombre')).toHaveValue('lo ');
    });

    it('limpiar desde la referencia descarta el texto pendiente', () => {
      const onFiltersChange = vi.fn();
      const ref = createRef<DataTableRef<Person>>();
      renderTable({ ref, columns: debouncedColumns, onFiltersChange });
      type('lopez');
      act(() => ref.current?.clearFilters());
      advance(1000);
      expect(onFiltersChange).not.toHaveBeenCalled();
      expect(filterInput('Nombre')).toHaveValue('');

      type('lopez');
      act(() => ref.current?.clearFilter('name'));
      advance(1000);
      expect(onFiltersChange).not.toHaveBeenCalled();
    });

    it('no pierde lo escrito si el padre aplica el filtro con retraso', () => {
      function AsyncParent() {
        const [filters, setFilters] = useState<TableFilter[]>([]);
        return (
          <DataTable
            columns={debouncedColumns}
            data={people}
            filters={filters}
            onFiltersChange={(next) => setTimeout(() => setFilters(next), 100)}
          />
        );
      }
      render(<AsyncParent />);
      type('lo');
      advance(300);
      type('lop');
      advance(100);
      expect(filterInput('Nombre')).toHaveValue('lop');
      advance(400);
      expect(filterInput('Nombre')).toHaveValue('lop');
    });
  });
});

describe('ordenamiento', () => {
  it('alterna ascendente, descendente y sin orden, sin mutar los datos', async () => {
    const user = userEvent.setup();
    const original = [...people];
    renderTable();
    const header = screen.getByRole('columnheader', { name: 'Edad' });
    const button = within(header).getByRole('button');

    await user.click(button);
    expect(getNames(1)).toEqual(['9', '25', '40', '']);
    expect(header).toHaveAttribute('aria-sort', 'ascending');
    await user.click(button);
    expect(getNames(1)).toEqual(['40', '25', '9', '']);
    expect(header).toHaveAttribute('aria-sort', 'descending');
    await user.click(button);
    expect(getNames()).toEqual(original.map(({ name }) => name));
    expect(header).not.toHaveAttribute('aria-sort');
    expect(people).toEqual(original);
  });
});

describe('paginación', () => {
  it('navega, cambia el tamaño y vuelve al inicio', async () => {
    const user = userEvent.setup();
    renderTable({ data: createPeople(30), rows: 10 });
    expect(getNames()).toHaveLength(10);
    await user.click(screen.getByRole('button', { name: 'Ir a la última página' }));
    expect(getNames()[0]).toBe('Persona 21');

    await user.click(screen.getByRole('combobox', { name: /Filas por página/ }));
    await user.click(screen.getByRole('option', { name: '25' }));
    expect(getNames()).toHaveLength(25);
    expect(getNames()[0]).toBe('Persona 1');
  });

  it('retrocede si la página deja de existir', () => {
    const { rerender } = render(<DataTable columns={columns} data={createPeople(11)} rows={5} defaultPage={2} />);
    expect(getNames()).toEqual(['Persona 11']);
    rerender(<DataTable columns={columns} data={createPeople(8)} rows={5} defaultPage={2} />);
    expect(getNames()).toEqual(['Persona 6', 'Persona 7', 'Persona 8']);
    rerender(<DataTable columns={columns} data={createPeople(11)} rows={5} defaultPage={2} />);
    expect(getNames()[0]).toBe('Persona 6');
  });

  it('se puede desactivar', () => {
    renderTable({ data: createPeople(60), enablePagination: false });
    expect(getNames()).toHaveLength(60);
    expect(screen.queryByText('Filas por página')).not.toBeInTheDocument();
  });

  it('con página controlada solo notifica; el padre decide', async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    renderTable({ data: createPeople(30), rows: 10, page: 0, onPageChange });
    await user.click(screen.getByRole('button', { name: 'Ir a la página siguiente' }));
    expect(onPageChange).toHaveBeenCalledExactlyOnceWith(1);
    expect(getNames()[0]).toBe('Persona 1');
  });
});

describe('modo servidor', () => {
  const serverProps = {
    paginationMode: 'server',
    filterMode: 'server',
    sortingMode: 'server',
    totalRows: 100,
    page: 3,
    pageSize: 2,
  } as const;

  it('no vuelve a filtrar, ordenar ni paginar lo recibido', () => {
    renderTable({
      ...serverProps,
      filters: [nameFilter('no coincide')],
      sorting: [{ columnId: 'name', direction: 'desc' }],
    });
    expect(getNames()).toEqual(people.map(({ name }) => name));
    expect(screen.getByText('Mostrando 7 – 8 de 100 registros')).toBeInTheDocument();
  });

  it('notifica filtros y orden, y pide la primera página', async () => {
    const user = userEvent.setup();
    const onFiltersChange = vi.fn();
    const onSortingChange = vi.fn();
    const onPageChange = vi.fn();
    renderTable({ ...serverProps, filters: [], sorting: [], onFiltersChange, onSortingChange, onPageChange });

    await user.type(filterInput('Nombre'), 'ana{Enter}');
    expect(onFiltersChange).toHaveBeenLastCalledWith([nameFilter('ana')]);
    expect(onPageChange).toHaveBeenCalledWith(0);

    await user.click(screen.getByRole('button', { name: 'Nombre' }));
    expect(onSortingChange).toHaveBeenCalledWith([{ columnId: 'name', direction: 'asc' }]);
  });

  it('no mueve la página mientras carga, pero corrige una página inexistente', () => {
    const onPageChange = vi.fn();
    const props = { ...serverProps, columns, onPageChange };
    const { rerender } = render(<DataTable<Person> {...props} data={[]} totalRows={0} loading />);
    expect(onPageChange).not.toHaveBeenCalled();
    rerender(<DataTable<Person> {...props} data={[]} totalRows={4} />);
    expect(onPageChange).toHaveBeenCalledWith(1);
  });

  it('funciona sin conocer el total', () => {
    const { rerender } = renderTable({ ...serverProps, totalRows: undefined, data: people.slice(0, 2) });
    expect(screen.getByText('Mostrando 7 – 8 de más de 8 registros')).toBeInTheDocument();
    rerender(<DataTable columns={columns} {...serverProps} totalRows={undefined} data={people.slice(0, 1)} />);
    expect(screen.getByText('Mostrando 7 – 7 de 7 registros')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ir a la página siguiente' })).toBeDisabled();
  });

  it('recuerda las filas seleccionadas de otras páginas con keepSelection', async () => {
    const user = userEvent.setup();
    const ref = createRef<DataTableRef<Person>>();
    function ServerTable() {
      const [page, setPage] = useState(0);
      return (
        <DataTable
          {...serverProps}
          ref={ref}
          columns={columns}
          data={people.slice(page * 2, page * 2 + 2)}
          totalRows={4}
          page={page}
          onPageChange={setPage}
          enableSelection
          keepSelection
        />
      );
    }
    render(<ServerTable />);
    await user.click(screen.getByRole('checkbox', { name: 'Seleccionar fila p1' }));
    await user.click(screen.getByRole('button', { name: 'Ir a la página siguiente' }));
    await user.click(screen.getByRole('checkbox', { name: 'Seleccionar fila p4' }));
    expect(ref.current?.getSelectedRows()).toEqual([people[0], people[3]]);
  });
});

describe('API imperativa', () => {
  const setup = (props: Partial<DataTableProps<Person>> = {}) => {
    const ref = createRef<DataTableRef<Person>>();
    renderTable({ ref, data: undefined, defaultData: people, ...props });
    return { run: (action: (api: DataTableRef<Person>) => void) => act(() => action(ref.current!)), ref };
  };

  it('reemplaza, actualiza, elimina e inserta en modo no controlado sin mutar el origen', () => {
    const snapshot = structuredClone(people);
    const { run } = setup();
    run((api) => api.replaceRowTable('p1', { ...people[0], name: 'Aurora' }));
    run((api) => api.updateRowTable('p2', { name: 'Bruno' }));
    run((api) => api.removeRowTable('p3'));
    run((api) => api.insertRowTable({ ...people[0], id: 'p5', name: 'Nueva' }));
    expect(getNames()).toEqual(['Nueva', 'Aurora', 'Bruno', 'Diana Ruiz']);
    expect(people).toEqual(snapshot);
  });

  it('acumula varias operaciones del mismo evento', () => {
    const { run } = setup();
    run((api) => {
      api.updateRowTable('p1', { name: 'A' });
      api.updateRowTable('p2', { name: 'B' });
      api.removeRowTable('p3');
    });
    expect(getNames()).toEqual(['A', 'B', 'Diana Ruiz']);
  });

  it('conserva filtros y orden, y recalcula el resultado', () => {
    const { run } = setup({
      defaultFilters: [nameFilter('lopez')],
      defaultSorting: [{ columnId: 'name', direction: 'asc' }],
    });
    expect(getNames()).toEqual(['Álvaro López', 'Carlos Lopez']);
    run((api) => api.updateRowTable('p1', { name: 'Zoe Lopez' }));
    expect(getNames()).toEqual(['Carlos Lopez', 'Zoe Lopez']);
    run((api) => api.updateRowTable('p3', { name: 'Carlos Pérez' }));
    expect(getNames()).toEqual(['Zoe Lopez']);
    expect(filterInput('Nombre')).toHaveValue('lopez');
  });

  it('avisa e ignora ids inexistentes y cambios de identificador', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const onDataChange = vi.fn();
    const { run } = setup({ onDataChange });
    run((api) => api.removeRowTable('nadie'));
    expect(onDataChange).not.toHaveBeenCalled();
    run((api) => api.updateRowTable('p1', { id: 'otro', name: 'A' }));
    expect(onDataChange.mock.lastCall?.[1]).toEqual({ type: 'update', id: 'p1', changes: { name: 'A' } });
    expect(warn).toHaveBeenCalledTimes(2);
  });

  it('con datos controlados notifica al padre, que es la fuente de verdad', () => {
    const onDataChange = vi.fn();
    const { run } = setup({ data: people, defaultData: undefined, onDataChange });
    run((api) => api.updateRowTable('p1', { name: 'A' }));
    expect(onDataChange).toHaveBeenCalledExactlyOnceWith(
      [{ ...people[0], name: 'A' }, ...people.slice(1)],
      { type: 'update', id: 'p1', changes: { name: 'A' } },
    );
    expect(getNames()[0]).toBe('Álvaro López');

    // El padre rechazó el cambio: la siguiente operación parte de los datos reales.
    run((api) => api.updateRowTable('p2', { name: 'B' }));
    expect(onDataChange.mock.lastCall?.[0][0]).toBe(people[0]);
  });

  it('con datos controlados y sin onDataChange no hace nada', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { run } = setup({ data: people, defaultData: undefined });
    run((api) => api.removeRowTable('p1'));
    expect(getNames()).toHaveLength(4);
    expect(warn).toHaveBeenCalledOnce();
  });

  it('mantiene la selección al reemplazar y la depura al eliminar', () => {
    const onSelectionChange = vi.fn();
    const { run, ref } = setup({ enableSelection: true, defaultSelectedRowIds: ['p1', 'p2'], onSelectionChange });
    run((api) => api.replaceRowTable('p1', { ...people[0], id: 'p1-real' }));
    expect(ref.current?.getSelectedRows().map(({ id }) => id)).toEqual(['p1-real', 'p2']);
    run((api) => api.removeRowTable('p2'));
    expect(onSelectionChange.mock.lastCall?.[0]).toEqual(['p1-real']);
  });

  it('restablece filtros, orden y paginación', () => {
    const { run } = setup({ rows: 2, defaultFilters: [nameFilter('a')] });
    run((api) => api.clearFilters());
    expect(getNames()).toEqual(['Álvaro López', 'beatriz Cruz']);
    fireEvent.click(screen.getByRole('button', { name: 'Edad' }));
    fireEvent.click(screen.getByRole('button', { name: 'Ir a la página siguiente' }));
    expect(getNames()).toEqual(['Álvaro López', 'Carlos Lopez']);
    run((api) => api.resetPagination());
    expect(getNames()).toEqual(['Diana Ruiz', 'beatriz Cruz']);
    run((api) => api.resetSorting());
    expect(getNames()).toEqual(['Álvaro López', 'beatriz Cruz']);
    run((api) => api.resetTable());
    expect(filterInput('Nombre')).toHaveValue('a');
  });
});

describe('selección', () => {
  const headerCheckbox = () => screen.getByRole('checkbox', { name: 'Seleccionar todas las filas de la página' });
  const rowCheckbox = (id: string) => screen.getByRole('checkbox', { name: `Seleccionar fila ${id}` });

  it('está desactivada por defecto', () => {
    renderTable();
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
  });

  it('selecciona filas y la página, con estado indeterminado y filas excluidas', async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    renderTable({ enableSelection: true, onSelectionChange, isRowSelectable: (row) => row.id !== 'p2' });
    await user.click(rowCheckbox('p1'));
    expect(onSelectionChange).toHaveBeenLastCalledWith(['p1'], [people[0]]);
    expect(headerCheckbox()).toBePartiallyChecked();
    expect(rowCheckbox('p2')).toBeDisabled();

    await user.click(headerCheckbox());
    expect(onSelectionChange.mock.lastCall?.[0].toSorted()).toEqual(['p1', 'p3', 'p4']);
    expect(headerCheckbox()).toBeChecked();
    await user.click(headerCheckbox());
    expect(onSelectionChange).toHaveBeenLastCalledWith([], []);
  });

  it('se descarta al cambiar de página salvo con keepSelection', async () => {
    const user = userEvent.setup();
    const next = () => user.click(screen.getByRole('button', { name: 'Ir a la página siguiente' }));
    const { unmount } = renderTable({ enableSelection: true, rows: 2 });
    await user.click(rowCheckbox('p1'));
    await next();
    expect(screen.queryByText(/seleccionado/)).not.toBeInTheDocument();
    unmount();

    renderTable({ enableSelection: true, rows: 2, keepSelection: true });
    await user.click(rowCheckbox('p1'));
    await next();
    expect(screen.getByText(/1 seleccionado/)).toBeInTheDocument();
  });

  it('admite selección controlada, única y acciones masivas', async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [ids, setIds] = useState<RowId[]>(['p1']);
      return (
        <DataTable
          columns={columns}
          data={people}
          enableSelection
          selectionMode="single"
          selectedRowIds={ids}
          onSelectionChange={setIds}
          renderBulkActions={({ selectedRows }) => <span>Exportar {selectedRows.map(({ name }) => name).join()}</span>}
        />
      );
    }
    render(<Controlled />);
    expect(screen.getByText('Exportar Álvaro López')).toBeInTheDocument();
    await user.click(rowCheckbox('p4'));
    expect(screen.getByText('Exportar Diana Ruiz')).toBeInTheDocument();
    expect(rowCheckbox('p1')).not.toBeChecked();
  });
});

describe('filas', () => {
  it('distingue el clic en la fila del clic en sus controles, y responde al teclado', async () => {
    const user = userEvent.setup();
    const onRowClick = vi.fn();
    const onEdit = vi.fn();
    renderTable({
      onRowClick,
      isRowDisabled: (row) => row.id === 'p2',
      rowActions: ({ row }) => <button onClick={() => onEdit(row.id)}>Editar {row.name}</button>,
    });
    await user.click(screen.getByRole('button', { name: 'Editar Diana Ruiz' }));
    expect(onEdit).toHaveBeenCalledWith('p4');
    await user.click(screen.getByText('beatriz Cruz'));
    expect(onRowClick).not.toHaveBeenCalled();

    await user.click(screen.getByText('Diana Ruiz', { selector: 'td' }));
    expect(onRowClick).toHaveBeenLastCalledWith(people[3]);
    screen.getByText('Álvaro López', { selector: 'td' }).closest('tr')?.focus();
    await user.keyboard('{Enter}');
    expect(onRowClick).toHaveBeenLastCalledWith(people[0]);
  });

  it('expande filas con su detalle', async () => {
    const user = userEvent.setup();
    renderTable({ renderExpandedRow: ({ row }) => <p>Detalle de {row.name}</p> });
    await user.click(screen.getByRole('button', { name: 'Expandir fila p4' }));
    expect(screen.getByText('Detalle de Diana Ruiz')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Contraer fila p4' }));
    expect(screen.queryByText('Detalle de Diana Ruiz')).not.toBeInTheDocument();
  });

  it('al seleccionar solo repinta la fila afectada, aunque onRowClick sea una función en línea', async () => {
    const user = userEvent.setup();
    const renderCell = vi.fn(({ row }: { row: Person }) => row.name);
    const memoColumns: ColumnDef<Person>[] = [{ id: 'name', header: 'Nombre', renderCell }];
    render(<DataTable columns={memoColumns} data={people} enableSelection onRowClick={() => undefined} />);
    renderCell.mockClear();
    await user.click(screen.getByRole('checkbox', { name: 'Seleccionar fila p2' }));
    expect(new Set(renderCell.mock.calls.map(([{ row }]) => row.id))).toEqual(new Set(['p2']));
  });
});

describe('estados', () => {
  it('distingue una tabla vacía de una búsqueda sin coincidencias', async () => {
    const user = userEvent.setup();
    const { rerender } = renderTable({ defaultFilters: [nameFilter('zzz')] });
    expect(screen.getByText('No hay resultados para los filtros aplicados')).toBeInTheDocument();
    rerender(<DataTable columns={columns} data={[]} emptyMessage="Sin personas" />);
    expect(screen.getByText('Sin personas')).toBeInTheDocument();
    rerender(<DataTable columns={columns} data={people} />);
    expect(screen.getByText('No hay resultados para los filtros aplicados')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Quitar filtros' }));
    expect(getNames()).toHaveLength(4);
  });

  it('muestra skeleton solo en la carga inicial; después conserva las filas', () => {
    const { rerender } = renderTable({ data: undefined, loading: true });
    expect(screen.getByRole('table')).toHaveAttribute('aria-busy', 'true');
    expect(screen.queryByText('No hay registros disponibles')).not.toBeInTheDocument();
    rerender(<DataTable columns={columns} data={people} loading />);
    expect(getNames()).toHaveLength(4);
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('muestra el error sin exponer el detalle técnico y permite reintentar', async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    const error = new Error('SQLSTATE 08006');
    const { rerender } = renderTable({ data: undefined, error, onRetry });
    expect(screen.getByRole('alert')).toHaveTextContent('No se pudo cargar la información.');
    expect(screen.queryByText(/SQLSTATE/)).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(onRetry).toHaveBeenCalledExactlyOnceWith();

    rerender(<DataTable columns={columns} data={people} error="Sin conexión" />);
    expect(screen.getByRole('alert')).toHaveTextContent('Sin conexión');
    expect(getNames()).toHaveLength(4);
  });
});
