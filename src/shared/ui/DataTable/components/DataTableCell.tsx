import { useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import TableCell from '@mui/material/TableCell';
import Tooltip from '@mui/material/Tooltip';
import type { TableColumn } from '../hooks/useTableColumns';
import type { CellContext, ColumnDef, DataTableDensity, RowContext } from '../types/dataTable.types';
import { formatCellValue, getCellValue } from '../utils/row.utils';
import { CELL_PADDING, getColumnLayout, getPinEdgeClass, getPinnedStyles } from './dataTable.styles';

interface CellContentProps<T> {
  column: ColumnDef<T>;
  context: CellContext<T>;
}

function CellContent<T>({ column, context }: CellContentProps<T>) {
  const { tooltip, truncate, renderCell } = column;
  const [isCut, setIsCut] = useState(false);

  const content = renderCell ? renderCell(context) : context.formattedValue;
  if (!tooltip && !truncate) return content;

  const getTitle = () => {
    if (tooltip === false) return '';
    if (typeof tooltip === 'function') return tooltip(context);
    return tooltip || isCut ? context.formattedValue : '';
  };

  return (
    <Tooltip title={getTitle()}>
      <Box
        component="span"
        onMouseEnter={({ currentTarget }) => setIsCut(currentTarget.scrollWidth > currentTarget.clientWidth)}
        sx={
          truncate
            ? { display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }
            : undefined
        }
      >
        {content}
      </Box>
    </Tooltip>
  );
}

interface DataTableCellProps<T> extends RowContext<T> {
  column: TableColumn<T>;
  density: DataTableDensity;
  /** Contenido extra posicionado respecto a la fila (barra de progreso de la fila). */
  overlay?: ReactNode;
}

export function DataTableCell<T>({
  column: { def, pin },
  density,
  row,
  rowId,
  rowIndex,
  rowState,
  overlay,
}: DataTableCellProps<T>) {
  const value = getCellValue(row, def);
  const context: CellContext<T> = {
    row,
    rowId,
    rowIndex,
    value,
    formattedValue: formatCellValue(row, value, def),
    density,
    rowState,
  };

  return (
    <TableCell
      align={def.align}
      data-pinned={pin?.side}
      className={getPinEdgeClass(pin)}
      sx={{ ...CELL_PADDING[density], ...getColumnLayout(def), ...getPinnedStyles(pin) }}>
      <CellContent column={def} context={context} />
      {overlay}
    </TableCell>
  );
}
