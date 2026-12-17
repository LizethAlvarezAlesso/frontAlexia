import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Typography from '@mui/material/Typography';
import type { PermissionItem } from '../../types';

interface PermissionChangesDialogProps {
  open: boolean;
  roleName: string;
  added: readonly PermissionItem[];
  removed: readonly PermissionItem[];
  saving: boolean;
  error?: string;
  onClose: () => void;
  onConfirm: () => void;
}

function ChangeList({ title, items }: { title: string; items: readonly PermissionItem[] }) {
  if (items.length === 0) return null;
  return (
    <Box sx={{ mt: 2 }}>
      <Typography variant="subtitle2" component="h3">
        {title}
      </Typography>
      <Box component="ul" sx={{ m: 0, mt: 0.5, pl: 2.5, maxHeight: 180, overflowY: 'auto' }}>
        {items.map((permission) => (
          <Typography component="li" variant="body2" key={permission.id}>
            {permission.moduleName} › {permission.name}{' '}
            <Typography component="span" variant="caption" sx={{ color: 'text.secondary', fontFamily: 'monospace' }}>
              {permission.code}
            </Typography>
          </Typography>
        ))}
      </Box>
    </Box>
  );
}

const count = (n: number, verb: string) => `Se ${n === 1 ? verb : `${verb}n`} ${n} ${n === 1 ? 'permiso' : 'permisos'}.`;

/** Confirma el cambio antes de enviarlo; muestra exactamente qué se agrega y qué se retira. */
export function PermissionChangesDialog({
  open,
  roleName,
  added,
  removed,
  saving,
  error,
  onClose,
  onConfirm,
}: PermissionChangesDialogProps) {
  return (
    <Dialog open={open} onClose={saving ? undefined : onClose} fullWidth maxWidth="sm" aria-labelledby="role-changes-title">
      <DialogTitle id="role-changes-title">Confirmar cambios de permisos</DialogTitle>
      <DialogContent>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        <Typography variant="body2">
          Rol: <strong>{roleName}</strong>
        </Typography>
        {added.length > 0 && <Typography variant="body2">{count(added.length, 'agregará')}</Typography>}
        {removed.length > 0 && <Typography variant="body2">{count(removed.length, 'retirará')}</Typography>}
        <ChangeList title="Se agregan" items={added} />
        <ChangeList title="Se retiran" items={removed} />
        <Alert severity="info" sx={{ mt: 2 }}>
          Estos cambios afectan el acceso de todas las personas que tienen este rol.
        </Alert>
      </DialogContent>
      <DialogActions>
        <Button variant="text" onClick={onClose} disabled={saving}>
          Cancelar
        </Button>
        <Button onClick={onConfirm} loading={saving}>
          Confirmar cambios
        </Button>
      </DialogActions>
    </Dialog>
  );
}
