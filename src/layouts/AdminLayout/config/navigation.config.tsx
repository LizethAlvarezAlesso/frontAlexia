import AccountTreeOutlined from '@mui/icons-material/AccountTreeOutlined';
import AppsOutlined from '@mui/icons-material/AppsOutlined';
import AssessmentOutlined from '@mui/icons-material/AssessmentOutlined';
import BadgeOutlined from '@mui/icons-material/BadgeOutlined';
import ContactsOutlined from '@mui/icons-material/ContactsOutlined';
import CorporateFareOutlined from '@mui/icons-material/CorporateFareOutlined';
import GroupOutlined from '@mui/icons-material/GroupOutlined';
import HelpOutlineOutlined from '@mui/icons-material/HelpOutlineOutlined';
import HistoryOutlined from '@mui/icons-material/HistoryOutlined';
import HomeOutlined from '@mui/icons-material/HomeOutlined';
import InsightsOutlined from '@mui/icons-material/InsightsOutlined';
import KeyOutlined from '@mui/icons-material/KeyOutlined';
import SettingsOutlined from '@mui/icons-material/SettingsOutlined';
import SmartToyOutlined from '@mui/icons-material/SmartToyOutlined';
import type { NavigationGroup, NavigationRootItem } from '../types/navigation.types';

export const navigationGroups = [
  { id: 'workspace', label: 'Workspace' },
  { id: 'administration', label: 'Administración' },
  { id: 'system', label: 'Sistema' },
] as const satisfies readonly NavigationGroup[];

type GroupId = (typeof navigationGroups)[number]['id'];

/**
 * Menú lateral y buscador global. Para publicar un módulo basta con agregarlo aquí
 * (o quitar su `enabled: false`): el menú no necesita cambios.
 */
export const navigationItems: (NavigationRootItem & { group: GroupId })[] = [
  { id: 'home', group: 'workspace', label: 'Inicio', path: '/dashboard', icon: <HomeOutlined /> },
  {
    id: 'applications',
    group: 'workspace',
    label: 'Aplicaciones',
    path: '/applications',
    icon: <AppsOutlined />,
    permissions: ['applications:read'],
  },
  {
    id: 'clients',
    group: 'workspace',
    label: 'Clientes',
    path: '/clients',
    icon: <ContactsOutlined />,
    permissions: ['clients:read'],
  },
  {
    id: 'projects',
    group: 'workspace',
    label: 'Proyectos',
    icon: <AccountTreeOutlined />,
    permissions: ['projects:read'],
    enabled: false,
  },
  {
    id: 'ai-agents',
    group: 'workspace',
    label: 'Agentes de IA',
    icon: <SmartToyOutlined />,
    permissions: ['ai-agents:read'],
    enabled: false,
  },
  {
    id: 'analytics',
    group: 'workspace',
    label: 'Analítica',
    icon: <InsightsOutlined />,
    permissions: ['analytics:read'],
    enabled: false,
  },
  {
    id: 'reports',
    group: 'workspace',
    label: 'Reportes',
    icon: <AssessmentOutlined />,
    permissions: ['reports:read'],
    enabled: false,
  },
  {
    id: 'users',
    group: 'administration',
    label: 'Usuarios',
    path: '/users',
    icon: <GroupOutlined />,
    permissions: ['users:read'],
  },
  {
    id: 'roles',
    group: 'administration',
    label: 'Roles',
    icon: <BadgeOutlined />,
    permissions: ['roles:read'],
    enabled: false,
  },
  {
    id: 'permissions',
    group: 'administration',
    label: 'Permisos',
    icon: <KeyOutlined />,
    permissions: ['permissions:read'],
    enabled: false,
  },
  {
    id: 'organizations',
    group: 'administration',
    label: 'Organizaciones',
    icon: <CorporateFareOutlined />,
    permissions: ['organizations:read'],
    enabled: false,
  },
  {
    id: 'audit',
    group: 'administration',
    label: 'Auditoría',
    icon: <HistoryOutlined />,
    permissions: ['audit:read'],
    enabled: false,
  },
  {
    id: 'settings',
    group: 'system',
    label: 'Configuración',
    icon: <SettingsOutlined />,
    permissions: ['settings:read'],
    enabled: false,
  },
  { id: 'help', group: 'system', label: 'Ayuda', icon: <HelpOutlineOutlined />, enabled: false },
];
