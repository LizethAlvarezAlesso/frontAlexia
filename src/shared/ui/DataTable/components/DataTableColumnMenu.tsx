import { useId, useState } from 'react';
import ViewColumnOutlinedIcon from '@mui/icons-material/ViewColumnOutlined';
import Checkbox from '@mui/material/Checkbox';
import IconButton from '@mui/material/IconButton';
import ListItemText from '@mui/material/ListItemText';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Tooltip from '@mui/material/Tooltip';
import type { ColumnDef } from '../types/dataTable.types';

interface DataTableColumnMenuProps<T> {
  columns: ColumnDef<T>[];
  isColumnVisible: (column: ColumnDef<T>) => boolean;
  onColumnVisibleChange: (columnId: string, visible: boolean) => void;
}

export function DataTableColumnMenu<T>({
  columns,
  isColumnVisible,
  onColumnVisibleChange,
}: DataTableColumnMenuProps<T>) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const menuId = useId();
  const visibleCount = columns.filter(isColumnVisible).length;

  return (
    <>
      <Tooltip title="Columnas">
        <IconButton
          size="small"
          aria-label="Elegir columnas visibles"
          aria-haspopup="menu"
          aria-expanded={anchor !== null}
          aria-controls={anchor ? menuId : undefined}
          onClick={(event) => setAnchor(event.currentTarget)}
        >
          <ViewColumnOutlinedIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      <Menu id={menuId} anchorEl={anchor} open={anchor !== null} onClose={() => setAnchor(null)}>
        {columns
          .filter(({ hideable }) => hideable !== false)
          .map((column) => {
            const visible = isColumnVisible(column);
            return (
              <MenuItem
                key={column.id}
                dense
                role="menuitemcheckbox"
                aria-checked={visible}
                // La tabla siempre conserva al menos una columna.
                disabled={visible && visibleCount === 1}
                onClick={() => onColumnVisibleChange(column.id, !visible)}
              >
                <Checkbox
                  size="small"
                  checked={visible}
                  disableRipple
                  tabIndex={-1}
                  slotProps={{ input: { 'aria-hidden': true } }}
                  sx={{ p: 0.5, mr: 1 }}
                />
                <ListItemText primary={column.header} />
              </MenuItem>
            );
          })}
      </Menu>
    </>
  );
}
