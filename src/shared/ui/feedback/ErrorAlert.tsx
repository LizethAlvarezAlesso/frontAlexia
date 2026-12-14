import type { ReactNode } from 'react';
import Alert, { type AlertProps } from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';

export interface ErrorAlertProps extends Omit<AlertProps, 'severity' | 'title'> {
  title?: ReactNode;
  severity?: 'error' | 'warning' | 'info';
}

/**
 * Mensaje de error o aviso con título opcional. Usa role="alert" (por defecto en MUI)
 * para que los lectores de pantalla lo anuncien al aparecer.
 */
export function ErrorAlert({ title, severity = 'error', children, ...rest }: ErrorAlertProps) {
  return (
    <Alert severity={severity} {...rest}>
      {title && <AlertTitle>{title}</AlertTitle>}
      {children}
    </Alert>
  );
}
