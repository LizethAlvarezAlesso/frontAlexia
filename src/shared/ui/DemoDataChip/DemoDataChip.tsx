import ScienceOutlined from '@mui/icons-material/ScienceOutlined';
import Chip from '@mui/material/Chip';
import Tooltip from '@mui/material/Tooltip';
import { env } from '../../config';

/** Aclara que los datos son simulados. Desaparece al usar el backend real. */
export function DemoDataChip() {
  if (!env.useMocks) return null;
  return (
    <Tooltip title="Información simulada para mostrar la interfaz. No proviene del backend." describeChild>
      <Chip size="small" variant="outlined" icon={<ScienceOutlined />} label="Datos de demostración" tabIndex={0} />
    </Tooltip>
  );
}
