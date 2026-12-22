import PaletteOutlined from '@mui/icons-material/PaletteOutlined';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';

interface AppearanceButtonProps {
  open: boolean;
  onClick: () => void;
}

const LABEL = 'Personalizar apariencia';

export function AppearanceButton({ open, onClick }: AppearanceButtonProps) {
  return (
    <Tooltip title={LABEL}>
      <IconButton
        aria-label={LABEL}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={onClick}
        sx={(theme) => ({ width: theme.alexia.layout.touchTarget, height: theme.alexia.layout.touchTarget })}
      >
        <PaletteOutlined />
      </IconButton>
    </Tooltip>
  );
}
