import type { ReactNode } from 'react';
import ChevronRightOutlined from '@mui/icons-material/ChevronRightOutlined';
import Box from '@mui/material/Box';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';

export interface EntityQuickAction {
  id: string;
  title: string;
  description?: string;
  icon: ReactNode;
  onClick: () => void;
}

export interface EntityQuickActionsProps {
  title: string;
  /** Solo las acciones que la persona puede usar: la feature decide cuáles. */
  actions: readonly EntityQuickAction[];
}

/** Accesos rápidos de una página de detalle. */
export function EntityQuickActions({ title, actions }: EntityQuickActionsProps) {
  if (actions.length === 0) return null;
  return (
    <Paper variant="outlined" sx={{ p: { xs: 1.5, sm: 2 }, height: '100%' }}>
      <Typography variant="subtitle1" component="h2" sx={{ fontWeight: 600, px: 1, mb: 0.5 }}>
        {title}
      </Typography>
      <List aria-label={title} disablePadding>
        {actions.map((action) => (
          <ListItemButton
            key={action.id}
            onClick={action.onClick}
            sx={(theme) => ({
              borderRadius: `${theme.alexia.radius.sm}px`,
              gap: 1.5,
              py: 1,
              transition: theme.transitions.create('background-color', {
                duration: theme.alexia.motion.duration.hover,
              }),
            })}
          >
            <Box
              aria-hidden
              sx={(theme) => ({
                display: 'grid',
                placeItems: 'center',
                flexShrink: 0,
                width: 36,
                height: 36,
                borderRadius: `${theme.alexia.radius.sm}px`,
                color: 'primary.main',
                bgcolor: theme.alpha((theme.vars ?? theme).palette.primary.main, 0.1),
              })}
            >
              {action.icon}
            </Box>
            <ListItemText
              primary={action.title}
              secondary={action.description}
              slotProps={{ primary: { sx: { fontWeight: 500 } } }}
            />
            <ChevronRightOutlined aria-hidden sx={{ color: 'text.secondary' }} />
          </ListItemButton>
        ))}
      </List>
    </Paper>
  );
}
