import { useMutation } from '@tanstack/react-query';
import { authApi } from '../api/auth.api';
import type { RegisterValues } from '../schemas/register.schema';

export function useRegister() {
  return useMutation({
    // La confirmación de contraseña es solo de la UI: no se envía al backend.
    mutationFn: (values: RegisterValues) =>
      authApi.register({
        fullName: values.fullName,
        email: values.email,
        password: values.password,
        acceptTerms: values.acceptTerms,
      }),
    retry: false,
  });
}
