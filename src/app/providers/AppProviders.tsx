import type { ReactNode } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@features/auth';
import { NotificationsProvider } from '@shared/ui';
import { ThemePreferencesProvider } from '../theme';
import { queryClient } from './queryClient';

/**
 * Todos los providers globales en un solo lugar.
 * El orden importa: tema (preferencias del navegador) → datos → notificaciones → sesión.
 * Las preferencias de apariencia no dependen de la sesión ni del servidor.
 */
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ThemePreferencesProvider>
      <QueryClientProvider client={queryClient}>
        <NotificationsProvider>
          <AuthProvider>{children}</AuthProvider>
        </NotificationsProvider>
      </QueryClientProvider>
    </ThemePreferencesProvider>
  );
}
