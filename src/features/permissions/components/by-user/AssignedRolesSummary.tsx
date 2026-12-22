import { useState } from 'react';
import BadgeOutlined from '@mui/icons-material/BadgeOutlined';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { formatDate } from '@shared/lib';
import type { AccessRole } from '../../types';

/** Chips visibles antes de agrupar el resto en «+N más». */
const VISIBLE_ROLES = 8;

interface AssignedRolesSummaryProps {
  roles: readonly AccessRole[];
  /** Sin él no se muestra «Administrar roles». */
  onManage?: () => void;
}

/** Roles asignados en una línea compacta; la edición vive en un panel lateral. */
export function AssignedRolesSummary({ roles, onManage }: AssignedRolesSummaryProps) {
  const [expanded, setExpanded] = useState(false);
  const assigned = roles.filter((role) => role.assigned);
  const shown = expanded ? assigned : assigned.slice(0, VISIBLE_ROLES);
  const hidden = assigned.length - shown.length;

  return (
    <Paper variant="outlined" component="section" aria-labelledby="assigned-roles-title" sx={{ p: 2 }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 1.5, alignItems: { sm: 'center' }, justifyContent: 'space-between' }}>
        <Stack direction="row" sx={{ gap: 1, alignItems: 'center' }}>
          <Typography id="assigned-roles-title" variant="subtitle1" component="h2" sx={{ fontWeight: 600 }}>
            Roles asignados
          </Typography>
          <Chip size="small" label={assigned.length} aria-label={`${assigned.length} asignados`} />
        </Stack>
        {onManage && (
          <Button variant="outlined" size="small" startIcon={<BadgeOutlined />} onClick={onManage}>
            Administrar roles
          </Button>
        )}
      </Stack>
      {assigned.length === 0 ? (
        <Typography variant="body2" sx={{ color: 'text.secondary', mt: 1 }}>
          No tiene roles: solo cuenta con lo que le den sus excepciones.
        </Typography>
      ) : (
        <Stack direction="row" component="ul" aria-label="Roles asignados" sx={{ gap: 1, flexWrap: 'wrap', m: 0, mt: 1.5, p: 0, listStyle: 'none' }}>
          {shown.map((role) => (
            <li key={role.id}>
              <Chip
                size="small"
                variant="outlined"
                color={role.isActive ? 'primary' : 'default'}
                label={[
                  role.name,
                  role.isSystem ? '· Plataforma' : '',
                  role.isActive ? '' : '· Inactivo',
                  role.validUntil ? `· vence ${formatDate(role.validUntil)}` : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              />
            </li>
          ))}
          {(hidden > 0 || expanded) && assigned.length > VISIBLE_ROLES && (
            <li>
              <Chip
                size="small"
                label={expanded ? 'Ver menos' : `+${hidden} más`}
                onClick={() => setExpanded((current) => !current)}
              />
            </li>
          )}
        </Stack>
      )}
    </Paper>
  );
}
