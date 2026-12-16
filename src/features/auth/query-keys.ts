/** Llaves centralizadas de React Query para la feature de autenticación. */
export const authQueryKeys = {
  all: ['auth'] as const,
  session: () => [...authQueryKeys.all, 'session'] as const,
  emailVerification: (token: string) => [...authQueryKeys.all, 'email-verification', token] as const,
};
