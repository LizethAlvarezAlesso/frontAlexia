import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import ListSubheader from '@mui/material/ListSubheader';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import { NavLink, useLocation } from 'react-router';
import { navigation } from './navigation';

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { pathname } = useLocation();

  return (
    <>
      <Toolbar>
        <Typography variant="h6" noWrap>
          Mi App
        </Typography>
      </Toolbar>
      {navigation.map((section, i) => (
        <List
          key={section.title ?? i}
          dense
          subheader={section.title ? <ListSubheader disableSticky>{section.title}</ListSubheader> : undefined}
        >
          {section.items.map((item) => (
            <ListItemButton
              key={item.path}
              component={NavLink}
              to={item.path}
              selected={pathname.startsWith(item.path)}
              onClick={onNavigate}
              sx={{ mx: 1, borderRadius: 1 }}
            >
              <ListItemIcon sx={{ minWidth: 36 }}>{item.icon}</ListItemIcon>
              <ListItemText primary={item.label} />
            </ListItemButton>
          ))}
        </List>
      ))}
    </>
  );
}
