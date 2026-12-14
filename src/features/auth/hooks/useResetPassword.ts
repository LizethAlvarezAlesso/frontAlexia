import { useMutation } from '@tanstack/react-query';
import { authApi } from '../api/auth.api';
import type { ResetPasswordValues } from '../schemas/password.schema';

export function useResetPassword(token: string) {
  return useMutation({
    mutationFn: (values: ResetPasswordValues) => authApi.resetPassword({ token, password: values.password }),
    retry: false,
  });
}
