import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import Alert, { type AlertColor } from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';

interface Notification {
  key: number;
  message: string;
  severity: AlertColor;
}

interface NotificationsContextValue {
  notify: (message: string, severity?: AlertColor) => void;
}

const NotificationsContext = createContext<NotificationsContextValue | null>(null);

/** Snackbar global: cualquier componente puede llamar a notify('Guardado'). */
export function NotificationsProvider({ children }: { children: ReactNode }) {
  const [current, setCurrent] = useState<Notification | null>(null);

  const notify = useCallback((message: string, severity: AlertColor = 'success') => {
    setCurrent({ key: Date.now(), message, severity });
  }, []);

  const value = useMemo(() => ({ notify }), [notify]);

  return (
    <NotificationsContext.Provider value={value}>
      {children}
      <Snackbar
        key={current?.key}
        open={!!current}
        autoHideDuration={4000}
        onClose={() => setCurrent(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert severity={current?.severity ?? 'info'} variant="filled" onClose={() => setCurrent(null)}>
          {current?.message}
        </Alert>
      </Snackbar>
    </NotificationsContext.Provider>
  );
}

export function useNotify() {
  const ctx = useContext(NotificationsContext);
  if (!ctx) throw new Error('useNotify debe usarse dentro de <NotificationsProvider>');
  return ctx.notify;
}
