import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { MOCK_DEMO_ACCOUNT } from '../api/auth.mock';
import { useLogin } from '../hooks/useLogin';
import { authQueryKeys } from '../query-keys';

afterEach(() => sessionStorage.clear());

const setup = () => {
  const queryClient = new QueryClient();
  queryClient.setQueryData(['clients', 'list'], 'datos de la cuenta anterior');
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  const { result } = renderHook(() => useLogin(), { wrapper });
  return { queryClient, login: result };
};

describe('useLogin', () => {
  it('guarda la sesión y descarta los datos de la cuenta anterior', async () => {
    const { queryClient, login } = setup();
    await act(() => login.current.mutateAsync({ ...MOCK_DEMO_ACCOUNT, rememberMe: false }));
    expect(queryClient.getQueryData(authQueryKeys.session())).toMatchObject({ email: MOCK_DEMO_ACCOUNT.email });
    expect(queryClient.getQueryData(['clients', 'list'])).toBeUndefined();
  });

  it('con credenciales incorrectas no crea una sesión', async () => {
    const { queryClient, login } = setup();
    await act(() =>
      expect(
        login.current.mutateAsync({ ...MOCK_DEMO_ACCOUNT, password: 'otra', rememberMe: false }),
      ).rejects.toMatchObject({ code: 'INVALID_CREDENTIALS' }),
    );
    expect(queryClient.getQueryData(authQueryKeys.session())).toBeUndefined();
  });
});
