import { QueryClient, QueryClientProvider, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { DataTable } from '../DataTable';
import { applyRowChange } from '../utils/row.utils';
import { columns, getNames, people, type Person } from './fixtures';

const queryKey = ['people'];

/** Mismo patrón que documenta el README: React Query es la fuente de verdad. */
function PeopleTable({ list, rename }: { list: () => Promise<Person[]>; rename: (id: string) => Promise<Person> }) {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey, queryFn: list });

  const mutation = useMutation({
    mutationFn: rename,
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<Person[]>(queryKey);
      queryClient.setQueryData<Person[]>(
        queryKey,
        (current) => current && applyRowChange(current, { type: 'update', id, changes: { name: 'Optimista' } }),
      );
      return { previous };
    },
    onError: (_error, _id, context) => queryClient.setQueryData(queryKey, context?.previous),
    onSuccess: (saved) =>
      queryClient.setQueryData<Person[]>(
        queryKey,
        (current) => current && applyRowChange(current, { type: 'replace', id: saved.id, row: saved }),
      ),
  });

  return (
    <DataTable
      columns={columns}
      data={data}
      loading={isLoading}
      rowActions={({ row }) => <button onClick={() => mutation.mutate(row.id)}>Renombrar {row.id}</button>}
    />
  );
}

async function setup(rename: (id: string) => Promise<Person>) {
  const list = vi.fn(async () => people);
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <PeopleTable list={list} rename={rename} />
    </QueryClientProvider>,
  );
  const user = userEvent.setup();
  await user.click(await screen.findByRole('button', { name: 'Renombrar p2' }));
  return list;
}

it('actualiza una fila de forma optimista y la confirma sin recargar la tabla', async () => {
  let confirm: (saved: Person) => void = () => undefined;
  const list = await setup(() => new Promise((resolve) => (confirm = resolve)));
  await waitFor(() => expect(getNames()[1]).toBe('Optimista'));
  confirm({ ...people[1], name: 'Guardado' });
  await waitFor(() => expect(getNames()[1]).toBe('Guardado'));
  expect(list).toHaveBeenCalledTimes(1);
});

it('revierte la fila si la mutación falla', async () => {
  let fail: (error: Error) => void = () => undefined;
  await setup(() => new Promise((_resolve, reject) => (fail = reject)));
  await waitFor(() => expect(getNames()[1]).toBe('Optimista'));
  fail(new Error('409'));
  await waitFor(() => expect(getNames()[1]).toBe('beatriz Cruz'));
});
