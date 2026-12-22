import type { ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Typography from '@mui/material/Typography';

export interface ChangeReviewEntry {
  id: number;
  label: string;
  code?: string;
}

export interface ChangeReviewDialogProps {
  open: boolean;
  title: string;
  /** Contexto y totales, en líneas. */
  summary: ReactNode;
  added: readonly ChangeReviewEntry[];
  removed: readonly ChangeReviewEntry[];
  addedTitle?: string;
  removedTitle?: string;
  /** Consecuencias del cambio. */
  notice: ReactNode;
  noticeSeverity?: 'info' | 'warning';
  confirmLabel: string;
  saving: boolean;
  error?: string;
  onClose: () => void;
  onConfirm: () => void;
}

function ChangeList({ title, items }: { title: string; items: readonly ChangeReviewEntry[] }) {
  if (items.length === 0) return null;
  return (
    <Box sx={{ mt: 2 }}>
      <Typography variant="subtitle2" component="h3">
        {title}
      </Typography>
      <Box component="ul" sx={{ m: 0, mt: 0.5, pl: 2.5, maxHeight: 180, overflowY: 'auto' }}>
        {items.map((item) => (
          <Typography component="li" variant="body2" key={item.id}>
            {item.label}{' '}
            {item.code && (
              <Typography component="span" variant="caption" sx={{ color: 'text.secondary', fontFamily: 'monospace' }}>
                {item.code}
              </Typography>
            )}
          </Typography>
        ))}
      </Box>
    </Box>
  );
}

/** Revisión antes de guardar: qué se agrega, qué se retira y sus consecuencias. */
export function ChangeReviewDialog({
  open,
  title,
  summary,
  added,
  removed,
  addedTitle = 'Se agregan',
  removedTitle = 'Se retiran',
  notice,
  noticeSeverity = 'info',
  confirmLabel,
  saving,
  error,
  onClose,
  onConfirm,
}: ChangeReviewDialogProps) {
  return (
    <Dialog open={open} onClose={saving ? undefined : onClose} fullWidth maxWidth="sm" aria-labelledby="change-review-title">
      <DialogTitle id="change-review-title">{title}</DialogTitle>
      <DialogContent>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        {summary}
        <ChangeList title={addedTitle} items={added} />
        <ChangeList title={removedTitle} items={removed} />
        <Alert severity={noticeSeverity} sx={{ mt: 2 }}>
          {notice}
        </Alert>
      </DialogContent>
      <DialogActions>
        <Button variant="text" onClick={onClose} disabled={saving}>
          Cancelar
        </Button>
        <Button onClick={onConfirm} loading={saving}>
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
