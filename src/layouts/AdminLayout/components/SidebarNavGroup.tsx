import { useId } from 'react';
import Box from '@mui/material/Box';
import List from '@mui/material/List';
import type { NavigationSection } from '../types/navigation.types';
import { SidebarNavItem } from './SidebarNavItem';

interface SidebarNavGroupProps {
  section: NavigationSection;
  isCollapsed: boolean;
  onNavigate?: () => void;
}

export function SidebarNavGroup({ section, isCollapsed, onNavigate }: SidebarNavGroupProps) {
  const titleId = useId();

  // Un módulo padre se muestra como acordeón (con su id estable); "General" conserva su título.
  if (section.icon !== undefined) {
    const item = { id: section.id, label: section.label, icon: section.icon, children: section.items };
    return (
      <List disablePadding sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)' }}>
        <SidebarNavItem item={item} isCollapsed={isCollapsed} onNavigate={onNavigate} />
      </List>
    );
  }

  return (
    <div>
      {/* La altura no cambia al contraer: el texto cede su lugar a una línea y los iconos no saltan. */}
      <Box
        sx={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          height: 32,
          px: 1.5,
          '&::after': {
            content: '""',
            position: 'absolute',
            insetInline: 12,
            borderTop: 1,
            borderColor: 'divider',
            opacity: isCollapsed ? 1 : 0,
          },
        }}
      >
        <Box
          component="h2"
          id={titleId}
          sx={(theme) => ({
            m: 0,
            whiteSpace: 'nowrap',
            typography: 'caption',
            fontWeight: 600,
            color: (theme.vars ?? theme).palette.sidebar.disabledText,
            opacity: isCollapsed ? 0 : 1,
            transition: theme.transitions.create('opacity', { duration: theme.alexia.motion.duration.layout }),
          })}
        >
          {section.label}
        </Box>
      </Box>
      <List disablePadding aria-labelledby={titleId} sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 0.5 }}>
        {section.items.map((item) => (
          <SidebarNavItem key={item.id} item={item} isCollapsed={isCollapsed} onNavigate={onNavigate} />
        ))}
      </List>
    </div>
  );
}
