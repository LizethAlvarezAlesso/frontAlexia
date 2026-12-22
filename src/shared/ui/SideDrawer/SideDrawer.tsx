import { useId, type FormEvent, type ReactNode } from 'react';
import CloseOutlined from '@mui/icons-material/CloseOutlined';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

export interface SideDrawerProps {
  open: boolean;
  title: string;
  description?: ReactNode;
  /** Mientras se guarda no se puede cerrar. */
  busy?: boolean;
  onClose: () => void;
  /** Si se indica, el panel es un formulario y el botón `type="submit"` lo envía. */
  onSubmit?: (event: FormEvent<HTMLFormElement>) => void;
  /** Botones del pie (Cancelar, Guardar…). */
  actions?: ReactNode;
  children: ReactNode;
}

/**
 * Panel lateral para tareas de un paso (agregar, designar…). Ancho completo en móvil. Se anuncia
 * como diálogo para lectores de pantalla.
 */
export function SideDrawer({ open, title, description, busy = false, onClose, onSubmit, actions, children }: SideDrawerProps) {
  const titleId = useId();
  const close = () => {
    if (!busy) onClose();
  };
  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={close}
      slotProps={{
        paper: {
          role: 'dialog',
          'aria-modal': true,
          'aria-labelledby': titleId,
          sx: { width: { xs: '100%', sm: 440 }, maxWidth: '100%' },
        },
      }}
    >
      <Box
        component={onSubmit ? 'form' : 'div'}
        noValidate={onSubmit ? true : undefined}
        onSubmit={onSubmit}
        sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}
      >
        <Stack direction="row" sx={{ alignItems: 'flex-start', gap: 1, p: 2.5, pb: 2 }}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography id={titleId} variant="h6" component="h2">
              {title}
            </Typography>
            {description && (
              <Typography variant="body2" component="div" sx={{ color: 'text.secondary', mt: 0.5 }}>
                {description}
              </Typography>
            )}
          </Box>
          <IconButton aria-label="Cerrar" onClick={close} disabled={busy} edge="end">
            <CloseOutlined />
          </IconButton>
        </Stack>
        <Divider />
        <Box sx={{ flex: 1, overflowY: 'auto', p: 2.5 }}>{children}</Box>
        {actions && (
          <>
            <Divider />
            <Stack direction="row" sx={{ gap: 1, justifyContent: 'flex-end', p: 2 }}>
              {actions}
            </Stack>
          </>
        )}
      </Box>
    </Drawer>
  );
}
