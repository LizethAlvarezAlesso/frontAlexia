import Button from '@mui/material/Button';
import { ErrorAlert } from '../../feedback/ErrorAlert';
import type { ErrorStateContext } from '../types/dataTable.types';

interface DataTableErrorStateProps extends ErrorStateContext {
  errorMessage?: string;
}

/**
 * Un `Error` nunca se muestra tal cual: `ApiError.message` es texto técnico del backend.
 * El consumidor traduce el error con `errorMessage` o pasando un texto en `error`.
 */
export function DataTableErrorState({
  error,
  errorMessage = 'No se pudo cargar la información.',
  onRetry,
}: DataTableErrorStateProps) {
  return (
    <ErrorAlert
      action={
        onRetry && (
          <Button color="inherit" size="small" variant="text" onClick={() => onRetry()}>
            Reintentar
          </Button>
        )
      }
    >
      {typeof error === 'string' ? error : errorMessage}
    </ErrorAlert>
  );
}
