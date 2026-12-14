/** Llaves centralizadas de React Query para la feature de autenticación. */
export const authKeys = {
  all: ['auth'] as const,
  session: () => [...authKeys.all, 'session'] as const,
  emailVerification: (token: string) => [...authKeys.all, 'email-verification', token] as const,
};
