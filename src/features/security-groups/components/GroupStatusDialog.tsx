import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import type { SecurityGroup } from '../types';
import { securityGroupErrorMessage } from '../utils/securityGroupError.utils';

interface GroupStatusDialogProps {
  group?: SecurityGroup;
  saving?: boolean;
  error?: unknown;
  onConfirm: () => void;
  onClose: () => void;
}

/** Confirma activar o desactivar un grupo explicando qué pasa con los accesos. */
export function GroupStatusDialog({ group, saving = false, error, onConfirm, onClose }: GroupStatusDialogProps) {
  const deactivating = group?.isActive ?? false;
  const titleId = 'group-status-dialog-title';

  return (
    <Dialog open={group !== undefined} onClose={saving ? undefined : onClose} aria-labelledby={titleId} maxWidth="sm" fullWidth>
      <DialogTitle id={titleId}>
        {deactivating ? `¿Desactivar ${group?.name ?? ''}?` : `¿Activar ${group?.name ?? ''}?`}
      </DialogTitle>
      <DialogContent>
        {error !== undefined && error !== null && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {securityGroupErrorMessage(error)}
          </Alert>
        )}
        {deactivating ? (
          <>
            <Typography variant="body2" sx={{ mb: 1 }}>
              Mientras el grupo esté inactivo:
            </Typography>
            <List dense disablePadding>
              <ListItem>
                <ListItemText primary="Los roles y permisos que el grupo otorga dejan de tener efecto de inmediato." />
              </ListItem>
              <ListItem>
                <ListItemText primary="Los administradores delegados no pueden administrarlo." />
              </ListItem>
              <ListItem>
                <ListItemText primary="Las cuentas, los roles globales y los demás grupos de cada integrante no cambian." />
              </ListItem>
              <ListItem>
                <ListItemText primary="No se borra nada: al activarlo de nuevo, los accesos vuelven como estaban." />
              </ListItem>
            </List>
          </>
        ) : (
          <Typography variant="body2">
            Los roles y permisos asignados en el grupo volverán a tener efecto y sus administradores delegados
            podrán administrarlo de nuevo.
          </Typography>
        )}
      </DialogContent>
      <DialogActions>
        <Button variant="text" onClick={onClose} disabled={saving}>
          Cancelar
        </Button>
        <Button color={deactivating ? 'error' : 'primary'} loading={saving} onClick={onConfirm}>
          {deactivating ? 'Desactivar grupo' : 'Activar grupo'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
