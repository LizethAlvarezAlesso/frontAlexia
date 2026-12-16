import DeleteOutline from '@mui/icons-material/DeleteOutlined';
import EditOutlined from '@mui/icons-material/EditOutlined';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import {
  DataTable,
  ErrorState,
  StatusChip,
  type ColumnDef,
  type DataTableProps,
  type StatusTone,
  type TableFilter,
} from '@shared/ui';
import { MODULE_KINDS, kindOf } from '../constants';
import { ModuleIconGlyph } from '../icons';
import type { AppModule } from '../types';

const typeOptions = [
  { value: 'GROUP', label: 'Padres' },
  { value: 'PAGE', label: 'Pantallas' },
];

const stateOf = (module: AppModule): { label: string; tone: StatusTone } => {
  if (!module.isActive) return { label: 'Inactivo', tone: 'neutral' };
  return module.isVisible ? { label: 'Activo', tone: 'success' } : { label: 'Oculto', tone: 'warning' };
};

const columns: ColumnDef<AppModule>[] = [
  {
    id: 'name',
    accessorKey: 'name',
    header: 'Módulo',
    renderCell: ({ row }) => (
      // La sangría muestra la jerarquía; el tipo y el padre también están en sus columnas.
      <Stack direction="row" sx={{ alignItems: 'center', gap: 1.5, py: 0.5, pl: { xs: 0, sm: (row.depth - 1) * 3 } }}>
        <Box
          sx={(theme) => ({
            display: { xs: 'none', sm: 'flex' },
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            width: 32,
            height: 32,
            borderRadius: `${theme.alexia.radius.sm}px`,
            color: 'primary.main',
            bgcolor: theme.alpha((theme.vars ?? theme).palette.primary.main, 0.1),
          })}
        >
          <ModuleIconGlyph icon={row.icon} fontSize="small" />
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Stack direction="row" sx={{ alignItems: 'center', gap: 1 }}>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {row.name}
            </Typography>
            {row.isSystem && <Chip size="small" variant="outlined" label="Plataforma" />}
          </Stack>
          <Typography variant="caption" component="div" noWrap sx={{ color: 'text.secondary' }}>
            {row.route ?? `Agrupa ${row.childrenCount} ${row.childrenCount === 1 ? 'módulo' : 'módulos'}`}
          </Typography>
        </Box>
      </Stack>
    ),
  },
  {
    id: 'type',
    accessorKey: 'type',
    header: 'Tipo',
    filter: { type: 'select', options: typeOptions },
    renderCell: ({ row }) => {
      const kind = MODULE_KINDS[kindOf(row)];
      return (
        <Tooltip title={kind.description}>
          <span>
            <StatusChip label={kind.label} tone={kind.tone} />
          </span>
        </Tooltip>
      );
    },
  },
  {
    id: 'parentName',
    accessorKey: 'parentName',
    header: 'Módulo padre',
    hideBelow: 'md',
    formatValue: ({ row }) => row.parentName ?? '—',
  },
  {
    id: 'state',
    header: 'Estado',
    hideBelow: 'sm',
    renderCell: ({ row }) => <StatusChip {...stateOf(row)} />,
  },
  { id: 'sortOrder', accessorKey: 'sortOrder', header: 'Orden', hideBelow: 'lg', align: 'right' },
];

type ControlledTableProps = Required<
  Pick<DataTableProps<AppModule>, 'onPageChange' | 'onPageSizeChange' | 'onFiltersChange'>
>;

interface ModulesTableProps extends ControlledTableProps {
  modules?: AppModule[];
  total?: number;
  page: number;
  pageSize: number;
  filters: TableFilter[];
  loading: boolean;
  refreshing: boolean;
  error: Error | null;
  isSearching: boolean;
  onRetry: () => void;
  /** Sin callback, la acción no se ofrece (p. ej. por falta de permiso). */
  onEdit?: (module: AppModule) => void;
  onDelete?: (module: AppModule) => void;
}

/** Presentación: recibe datos y callbacks, no sabe de la API. */
export function ModulesTable({ modules, total, isSearching, onEdit, onDelete, ...table }: ModulesTableProps) {
  const hasActions = Boolean(onEdit || onDelete);

  return (
    <DataTable<AppModule>
      {...table}
      ariaLabel="Módulos del sistema"
      columns={columns}
      data={modules}
      totalRows={total}
      getRowId={(module) => module.id}
      getRowLabel={(module) => module.name}
      paginationMode="server"
      filterMode="server"
      showFilterChips
      rowsPerPageOptions={[10, 25, 50, 100]}
      emptyMessage={isSearching ? 'Ningún módulo coincide con la búsqueda' : 'Aún no hay módulos'}
      renderErrorState={({ error, onRetry }) => <ErrorState error={error} onRetry={onRetry} />}
      rowActionsHeader="Acciones"
      rowActions={
        hasActions
          ? ({ row }) => (
              <>
                {onEdit && (
                  <Tooltip title={`Editar ${row.name}`}>
                    <IconButton size="small" aria-label={`Editar ${row.name}`} onClick={() => onEdit(row)}>
                      <EditOutlined fontSize="small" />
                    </IconButton>
                  </Tooltip>
                )}
                {onDelete && (
                  <Tooltip
                    title={
                      row.isSystem
                        ? 'Los módulos de la plataforma no se eliminan'
                        : row.childrenCount > 0
                          ? 'Primero mueve o elimina los módulos que contiene'
                          : `Eliminar ${row.name}`
                    }
                  >
                    {/* El span mantiene el tooltip cuando el botón está deshabilitado. */}
                    <span>
                      <IconButton
                        size="small"
                        color="error"
                        aria-label={`Eliminar ${row.name}`}
                        disabled={row.isSystem || row.childrenCount > 0}
                        onClick={() => onDelete(row)}
                      >
                        <DeleteOutline fontSize="small" />
                      </IconButton>
                    </span>
                  </Tooltip>
                )}
              </>
            )
          : undefined
      }
    />
  );
}
