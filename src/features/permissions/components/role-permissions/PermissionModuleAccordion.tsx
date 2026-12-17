import ExpandMoreOutlined from '@mui/icons-material/ExpandMoreOutlined';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import type { ModuleIcon } from '@features/modules';
import type { PermissionItem } from '../../types';
import type { ModuleGroup } from '../../utils/permission.utils';
import { ModuleBadge } from './ModuleBadge';
import { PermissionDetailPanel, type PermissionSelection } from './PermissionDetailPanel';

interface PermissionModuleAccordionProps extends PermissionSelection {
  module: ModuleGroup<PermissionItem>;
  icon: ModuleIcon | null;
  expanded: boolean;
  onExpand: (expanded: boolean) => void;
}

/**
 * Un módulo en pantallas pequeñas. Usa el mismo panel de permisos que el escritorio; su contenido
 * solo se monta al abrirlo.
 */
export function PermissionModuleAccordion({ module, icon, expanded, onExpand, ...selection }: PermissionModuleAccordionProps) {
  const assigned = module.items.filter((permission) => selection.selected.has(permission.id)).length;
  const id = `module-accordion-${module.moduleId}`;
  return (
    <Accordion
      expanded={expanded}
      onChange={(_, isExpanded) => onExpand(isExpanded)}
      disableGutters
      variant="outlined"
      slotProps={{ transition: { unmountOnExit: true } }}
    >
      <AccordionSummary expandIcon={<ExpandMoreOutlined />} id={`${id}-header`} aria-controls={`${id}-content`}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0, flex: 1 }}>
          <ModuleBadge icon={icon} selected={expanded} />
          <Typography variant="body2" sx={{ fontWeight: 600, flex: 1, minWidth: 0 }} noWrap>
            {module.moduleName}
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary', mr: 1, fontVariantNumeric: 'tabular-nums' }}>
            {assigned}/{module.items.length}
          </Typography>
        </Box>
      </AccordionSummary>
      <AccordionDetails>
        <PermissionDetailPanel module={module} showHeader={false} {...selection} />
      </AccordionDetails>
    </Accordion>
  );
}
