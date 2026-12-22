import Chip from '@mui/material/Chip';
import { CLIENT_STATUSES } from '../constants';
import type { ClientStatus } from '../types';

export function ClientStatusChip({ status }: { status: ClientStatus }) {
  return <Chip size="small" variant="outlined" {...CLIENT_STATUSES[status]} />;
}
