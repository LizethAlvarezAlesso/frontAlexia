import ExpandMoreOutlined from '@mui/icons-material/ExpandMoreOutlined';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { ModuleBadge } from './ModuleBadge';
import { ModuleItemsPanel } from './ModuleItemsPanel';
import { moduleTotals } from './selection.utils';
import type { ItemListSlots, SelectionController, SelectionModule, SelectionTerminology } from './types';

interface ModuleItemsAccordionProps extends ItemListSlots {
  module: SelectionModule;
  path: readonly string[];
  expanded: boolean;
  onExpand: (expanded: boolean) => void;
  selection: SelectionController;
  terminology: SelectionTerminology;
}

/** Un módulo en pantallas pequeñas: el mismo panel de escritorio, montado solo al abrirlo. */
export function ModuleItemsAccordion({
  module,
  path,
  expanded,
  onExpand,
  selection,
  terminology,
  filters,
  renderItem,
}: ModuleItemsAccordionProps) {
  const totals = moduleTotals({ ...module, children: [] }, selection.selected);
  const id = `module-accordion-${module.key}`;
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
          <ModuleBadge icon={module.icon} selected={expanded} />
          <Box sx={{ flex: 1, minWidth: 0 }}>
            {path.length > 0 && (
              <Typography variant="caption" noWrap sx={{ color: 'text.secondary', display: 'block' }}>
                {path.join(' › ')}
              </Typography>
            )}
            <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>
              {module.name}
            </Typography>
          </Box>
          <Typography variant="caption" sx={{ color: 'text.secondary', mr: 1, fontVariantNumeric: 'tabular-nums' }}>
            {totals.selected}/{totals.total}
          </Typography>
        </Box>
      </AccordionSummary>
      <AccordionDetails>
        <ModuleItemsPanel
          module={module}
          selection={selection}
          terminology={terminology}
          showHeader={false}
          filters={filters}
          renderItem={renderItem}
        />
      </AccordionDetails>
    </Accordion>
  );
}
