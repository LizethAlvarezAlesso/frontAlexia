import type { ReactNode } from 'react';
import DashboardOutlined from '@mui/icons-material/DashboardOutlined';
import GroupOutlined from '@mui/icons-material/GroupOutlined';

export interface NavItem {
  label: string;
  path: string;
  icon: ReactNode;
}

export interface NavSection {
  title?: string;
  items: NavItem[];
}

/** Menú lateral. Agrega aquí cada módulo nuevo. */
export const navigation: NavSection[] = [
  {
    items: [{ label: 'Inicio', path: '/dashboard', icon: <DashboardOutlined /> }],
  },
  {
    title: 'Gestión',
    items: [{ label: 'Clientes', path: '/clientes', icon: <GroupOutlined /> }],
  },
];
