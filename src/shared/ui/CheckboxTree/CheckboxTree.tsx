import { useId, useMemo, useState, type ReactNode } from 'react';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import Collapse from '@mui/material/Collapse';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { EmptyState } from '../EmptyState/EmptyState';
import { SearchField } from '../SearchField/SearchField';
import {
  collectBranchIds,
  collectLeaves,
  filterTree,
  type CheckboxTreeNode,
} from './checkboxTree.utils';

export type { CheckboxTreeNode } from './checkboxTree.utils';

export interface CheckboxTreeProps {
  /** Jerarquía de cualquier profundidad. Solo las hojas tienen `value`. */
  nodes: readonly CheckboxTreeNode[];
  /** Valores marcados. */
  value?: readonly number[];
  /** Sin `onChange`, el árbol es de solo lectura. */
  onChange?: (value: number[]) => void;
  /** `false`: sin casillas, solo estructura (p. ej. una matriz de estados con `adornment`). */
  selectable?: boolean;
  /** Nombre accesible del conjunto. */
  ariaLabel: string;
  searchPlaceholder?: string;
  /** Texto del contador, p. ej. `(3, 10) => '3 de 10 permisos'`. */
  countLabel?: (selected: number, total: number) => string;
  /** Texto cuando no hay nodos. */
  emptyMessage?: string;
  /** Desplegadas al inicio: todas o ninguna. */
  defaultExpanded?: 'all' | 'none';
}

const defaultCountLabel = (selected: number, total: number) => `${selected} de ${total} seleccionados`;

/**
 * Árbol de casillas controlado y de presentación: no conoce la entidad que representa ni hace
 * peticiones. La selección masiva de una rama solo afecta a las hojas habilitadas.
 */
export function CheckboxTree({
  nodes,
  value = [],
  onChange,
  selectable = true,
  ariaLabel,
  searchPlaceholder = 'Buscar',
  countLabel = defaultCountLabel,
  emptyMessage = 'No hay elementos',
  defaultExpanded = 'all',
}: CheckboxTreeProps) {
  const [search, setSearch] = useState('');
  const branchIds = useMemo(() => collectBranchIds(nodes), [nodes]);
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(() =>
    defaultExpanded === 'all' ? new Set() : new Set(collectBranchIds(nodes)),
  );
  const visible = useMemo(() => filterTree(nodes, search), [nodes, search]);
  const leaves = useMemo(() => collectLeaves(nodes), [nodes]);
  const selected = useMemo(() => new Set(value), [value]);
  const editable = selectable && onChange !== undefined;
  const searching = search.trim() !== '';

  const toggle = (values: readonly number[], checked: boolean) => {
    if (!onChange) return;
    const next = new Set(selected);
    for (const item of values) {
      if (checked) next.add(item);
      else next.delete(item);
    }
    onChange([...next]);
  };
  const clearSelection = () =>
    toggle(
      leaves.filter((leaf) => !leaf.disabled).map((leaf) => leaf.value),
      false,
    );
  const toggleBranch = (id: string) =>
    setCollapsed((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const selectedCount = leaves.filter((leaf) => selected.has(leaf.value)).length;

  return (
    <Box role="group" aria-label={ariaLabel}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        sx={{ gap: 1, mb: 1.5, alignItems: { sm: 'center' }, justifyContent: 'space-between' }}
      >
        <Box sx={{ flex: 1, maxWidth: { sm: 360 } }}>
          <SearchField value={search} onChange={setSearch} placeholder={searchPlaceholder} />
        </Box>
        <Stack direction="row" sx={{ gap: 0.5, flexWrap: 'wrap', alignItems: 'center' }}>
          {selectable && (
            <Typography variant="body2" sx={{ color: 'text.secondary', mr: 1 }} aria-live="polite">
              {countLabel(selectedCount, leaves.length)}
            </Typography>
          )}
          <Button size="small" variant="text" onClick={() => setCollapsed(new Set())}>
            Expandir todo
          </Button>
          <Button size="small" variant="text" onClick={() => setCollapsed(new Set(branchIds))}>
            Contraer todo
          </Button>
          {editable && (
            <Button size="small" variant="text" onClick={clearSelection} disabled={selectedCount === 0}>
              Limpiar selección
            </Button>
          )}
        </Stack>
      </Stack>

      {visible.length === 0 ? (
        <EmptyState
          title={searching ? 'Nada coincide con la búsqueda' : emptyMessage}
          description={searching ? 'Prueba con otro nombre o código.' : undefined}
        />
      ) : (
        <Stack sx={{ gap: 1 }}>
          {visible.map((node) => (
            <TreeNode
              key={node.id}
              node={node}
              depth={0}
              selected={selected}
              selectable={selectable}
              editable={editable}
              isCollapsed={(id) => !searching && collapsed.has(id)}
              onToggleBranch={toggleBranch}
              onToggle={toggle}
            />
          ))}
        </Stack>
      )}
    </Box>
  );
}

interface TreeNodeProps {
  node: CheckboxTreeNode;
  depth: number;
  selected: ReadonlySet<number>;
  selectable: boolean;
  editable: boolean;
  isCollapsed: (id: string) => boolean;
  onToggleBranch: (id: string) => void;
  onToggle: (values: readonly number[], checked: boolean) => void;
}

function TreeNode(props: TreeNodeProps) {
  return props.node.children === undefined ? <Leaf {...props} /> : <Branch {...props} />;
}

function Branch({ node, depth, selected, selectable, editable, isCollapsed, onToggleBranch, onToggle }: TreeNodeProps) {
  const contentId = useId();
  const labelId = useId();
  const leaves = collectLeaves(node.children ?? []);
  const enabled = leaves.filter((leaf) => !leaf.disabled);
  const enabledSelected = enabled.filter((leaf) => selected.has(leaf.value)).length;
  const anySelected = leaves.some((leaf) => selected.has(leaf.value));
  const checked = enabled.length > 0 && enabledSelected === enabled.length;
  const collapsed = isCollapsed(node.id);
  const selectedCount = leaves.filter((leaf) => selected.has(leaf.value)).length;

  return (
    <Box
      role="group"
      aria-labelledby={labelId}
      sx={(theme) => ({
        border: depth === 0 ? 1 : 0,
        borderLeft: depth === 0 ? 1 : 2,
        borderColor: 'divider',
        borderRadius: depth === 0 ? `${theme.alexia.radius.sm}px` : 0,
        ml: depth === 0 ? 0 : 1.5,
      })}
    >
      <Stack
        direction="row"
        sx={{
          alignItems: 'center',
          gap: 0.5,
          px: 0.5,
          py: 0.25,
          bgcolor: depth === 0 ? 'action.hover' : 'transparent',
        }}
      >
        <IconButton
          size="small"
          aria-expanded={!collapsed}
          aria-controls={contentId}
          aria-label={`${collapsed ? 'Expandir' : 'Contraer'} ${node.label}`}
          onClick={() => onToggleBranch(node.id)}
        >
          <ExpandMoreIcon
            fontSize="small"
            sx={{ transition: 'transform 150ms', transform: collapsed ? 'rotate(-90deg)' : 'none' }}
          />
        </IconButton>
        {selectable && (
          <Tooltip title={enabled.length === 0 ? 'No hay elementos que puedas cambiar aquí' : ''}>
            <span>
              <Checkbox
                size="small"
                checked={checked}
                indeterminate={!checked && anySelected}
                disabled={!editable || enabled.length === 0}
                onChange={(event) =>
                  onToggle(
                    enabled.map((leaf) => leaf.value),
                    event.target.checked,
                  )
                }
                slotProps={{ input: { 'aria-label': `Todo ${node.label}` } }}
              />
            </span>
          </Tooltip>
        )}
        <Typography id={labelId} variant="subtitle2" component="span" sx={{ flex: 1, minWidth: 0 }}>
          {node.label}
          {node.secondaryLabel && (
            <Typography component="span" variant="caption" sx={{ color: 'text.secondary', ml: 1 }}>
              {node.secondaryLabel}
            </Typography>
          )}
        </Typography>
        {node.adornment}
        {selectable && (
          <Chip
            size="small"
            variant="outlined"
            label={`${selectedCount}/${leaves.length}`}
            aria-label={`${selectedCount} de ${leaves.length} marcados en ${node.label}`}
          />
        )}
      </Stack>
      <Collapse in={!collapsed} id={contentId} unmountOnExit>
        <Stack sx={{ gap: 0.25, py: 0.5, pr: 1, pl: depth === 0 ? 1 : 0.5 }}>
          {(node.children ?? []).map((child) => (
            <TreeNode
              key={child.id}
              node={child}
              depth={depth + 1}
              selected={selected}
              selectable={selectable}
              editable={editable}
              isCollapsed={isCollapsed}
              onToggleBranch={onToggleBranch}
              onToggle={onToggle}
            />
          ))}
        </Stack>
      </Collapse>
    </Box>
  );
}

function Leaf({ node, selected, selectable, editable, onToggle }: TreeNodeProps) {
  const value = node.value;
  const labelId = useId();
  const label: ReactNode = (
    <Box id={labelId} sx={{ minWidth: 0 }}>
      <Typography variant="body2" component="span">
        {node.label}
      </Typography>
      {node.secondaryLabel && (
        <Typography variant="caption" component="span" sx={{ color: 'text.secondary', ml: 1 }}>
          {node.secondaryLabel}
        </Typography>
      )}
    </Box>
  );

  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      sx={{
        alignItems: { sm: 'center' },
        gap: { xs: 0.25, sm: 1 },
        pl: selectable ? 2.5 : 4.5,
        pr: 0.5,
        py: 0.25,
        borderRadius: 1,
        '&:hover': { bgcolor: 'action.hover' },
      }}
    >
      <Tooltip title={node.hint ?? ''} placement="top-start">
        <Stack direction="row" sx={{ alignItems: 'center', flex: 1, minWidth: 0 }}>
          {selectable && value !== undefined && (
            <Checkbox
              size="small"
              checked={selected.has(value)}
              disabled={!editable || node.disabled === true}
              onChange={(event) => onToggle([value], event.target.checked)}
              slotProps={{ input: { 'aria-labelledby': labelId } }}
            />
          )}
          {label}
        </Stack>
      </Tooltip>
      {node.adornment && (
        <Stack direction="row" sx={{ gap: 0.5, flexWrap: 'wrap', alignItems: 'center', pl: { xs: 4, sm: 0 } }}>
          {node.adornment}
        </Stack>
      )}
    </Stack>
  );
}
