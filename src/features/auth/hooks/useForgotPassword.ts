import { useMutation } from '@tanstack/react-query';
import { authApi } from '../api/auth.api';
import type { ForgotPasswordValues } from '../schemas/password.schema';

export function useForgotPassword() {
  return useMutation({
    mutationFn: (values: ForgotPasswordValues) => authApi.forgotPassword(values),
    retry: false,
  });
}
