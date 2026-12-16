import { QueryClient } from '@tanstack/react-query';
import { ApiError, IntegrationPendingError } from '@shared/api';

const MAX_RETRIES = 1;

/** 4xx: repetir la misma petición no cambia la respuesta (y ante un 429 la empeora). */
const isClientError = (status: number) => status >= 400 && status < 500;

function shouldRetry(failureCount: number, error: Error): boolean {
  if (error instanceof IntegrationPendingError) return false;
  if (error instanceof ApiError && isClientError(error.status)) return false;
  return failureCount < MAX_RETRIES;
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: shouldRetry,
      refetchOnWindowFocus: false,
    },
  },
});
