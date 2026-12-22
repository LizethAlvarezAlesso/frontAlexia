import { useId, useState } from 'react';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Tooltip from '@mui/material/Tooltip';
import { ExcelIcon } from '../../icons/ExcelIcon';
import type { DataTableExportFormat } from '../types/dataTable.types';
import { getToolButtonStyles } from './dataTable.styles';

/** Formatos que se muestran con el icono de Excel. */
const EXCEL_IDS = new Set(['xlsx', 'xls', 'excel']);

interface DataTableExportButtonProps {
  formats?: readonly DataTableExportFormat[];
  onExport: (format: string | undefined) => void;
}

/** Un formato (o ninguno): exporta directo. Varios: menú para elegir. */
export function DataTableExportButton({ formats = [], onExport }: DataTableExportButtonProps) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const menuId = useId();
  const hasMenu = formats.length > 1;
  const single = formats.length === 1 ? formats[0] : undefined;
  const isExcel = formats.length > 0 && formats.every(({ id }) => EXCEL_IDS.has(id.toLowerCase()));
  const label = single ? `Exportar como ${single.label}` : 'Exportar';

  return (
    <>
      <Tooltip title={label}>
        <IconButton
          sx={(theme) => getToolButtonStyles(theme, anchor !== null)}
          aria-label={label}
          aria-haspopup={hasMenu ? 'menu' : undefined}
          aria-expanded={hasMenu ? anchor !== null : undefined}
          aria-controls={hasMenu && anchor ? menuId : undefined}
          onClick={(event) => (hasMenu ? setAnchor(event.currentTarget) : onExport(single?.id))}
        >
          {isExcel ? <ExcelIcon /> : <FileDownloadOutlinedIcon fontSize="small" />}
        </IconButton>
      </Tooltip>
      {hasMenu && (
        <Menu id={menuId} anchorEl={anchor} open={anchor !== null} onClose={() => setAnchor(null)}>
          {formats.map((format) => (
            <MenuItem
              key={format.id}
              dense
              onClick={() => {
                setAnchor(null);
                onExport(format.id);
              }}
            >
              {format.label}
            </MenuItem>
          ))}
        </Menu>
      )}
    </>
  );
}
