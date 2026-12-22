import AccountBalanceOutlined from '@mui/icons-material/AccountBalanceOutlined';
import AnalyticsOutlined from '@mui/icons-material/AnalyticsOutlined';
import AppsOutlined from '@mui/icons-material/AppsOutlined';
import AssessmentOutlined from '@mui/icons-material/AssessmentOutlined';
import AssignmentOutlined from '@mui/icons-material/AssignmentOutlined';
import AttachMoneyOutlined from '@mui/icons-material/AttachMoneyOutlined';
import BadgeOutlined from '@mui/icons-material/BadgeOutlined';
import BarChartOutlined from '@mui/icons-material/BarChartOutlined';
import BuildOutlined from '@mui/icons-material/BuildOutlined';
import BusinessOutlined from '@mui/icons-material/BusinessOutlined';
import CalendarMonthOutlined from '@mui/icons-material/CalendarMonthOutlined';
import CategoryOutlined from '@mui/icons-material/CategoryOutlined';
import ChatOutlined from '@mui/icons-material/ChatOutlined';
import CloudOutlined from '@mui/icons-material/CloudOutlined';
import DashboardOutlined from '@mui/icons-material/DashboardOutlined';
import DescriptionOutlined from '@mui/icons-material/DescriptionOutlined';
import EventOutlined from '@mui/icons-material/EventOutlined';
import ExtensionOutlined from '@mui/icons-material/ExtensionOutlined';
import FolderOutlined from '@mui/icons-material/FolderOutlined';
import GroupOutlined from '@mui/icons-material/GroupOutlined';
import HelpOutlineOutlined from '@mui/icons-material/HelpOutlineOutlined';
import HistoryOutlined from '@mui/icons-material/HistoryOutlined';
import HomeOutlined from '@mui/icons-material/HomeOutlined';
import InventoryOutlined from '@mui/icons-material/InventoryOutlined';
import KeyOutlined from '@mui/icons-material/KeyOutlined';
import LocalShippingOutlined from '@mui/icons-material/LocalShippingOutlined';
import LockOutlined from '@mui/icons-material/LockOutlined';
import MailOutlined from '@mui/icons-material/MailOutlined';
import MapOutlined from '@mui/icons-material/MapOutlined';
import NotificationsOutlined from '@mui/icons-material/NotificationsOutlined';
import PeopleOutlined from '@mui/icons-material/PeopleOutlined';
import PersonOutlined from '@mui/icons-material/PersonOutlined';
import PublicOutlined from '@mui/icons-material/PublicOutlined';
import ReceiptOutlined from '@mui/icons-material/ReceiptOutlined';
import SchoolOutlined from '@mui/icons-material/SchoolOutlined';
import SecurityOutlined from '@mui/icons-material/SecurityOutlined';
import SettingsOutlined from '@mui/icons-material/SettingsOutlined';
import ShoppingCartOutlined from '@mui/icons-material/ShoppingCartOutlined';
import StorageOutlined from '@mui/icons-material/StorageOutlined';
import StoreOutlined from '@mui/icons-material/StoreOutlined';
import TaskOutlined from '@mui/icons-material/TaskOutlined';
import TuneOutlined from '@mui/icons-material/TuneOutlined';
import ViewModuleOutlined from '@mui/icons-material/ViewModuleOutlined';
import WorkOutlined from '@mui/icons-material/WorkOutlined';
import type { SvgIconProps } from '@mui/material/SvgIcon';
import type { ComponentType } from 'react';
import type { ApiResponseBody } from '@shared/api';

type ContractIcon = NonNullable<ApiResponseBody<'/api/v1/modules', 'get'>['items'][number]['icon']>;

/**
 * Iconos que el backend acepta para un módulo, con su dibujo y su nombre en español.
 * `satisfies` obliga a que coincidan con el contrato: si el backend agrega uno, esto no compila.
 */
export const MODULE_ICONS = {
  AccountBalance: { Icon: AccountBalanceOutlined, label: 'Banco' },
  Analytics: { Icon: AnalyticsOutlined, label: 'Analítica' },
  Apps: { Icon: AppsOutlined, label: 'Aplicaciones' },
  Assessment: { Icon: AssessmentOutlined, label: 'Reporte' },
  Assignment: { Icon: AssignmentOutlined, label: 'Asignación' },
  AttachMoney: { Icon: AttachMoneyOutlined, label: 'Dinero' },
  Badge: { Icon: BadgeOutlined, label: 'Credencial' },
  BarChart: { Icon: BarChartOutlined, label: 'Gráfica' },
  Build: { Icon: BuildOutlined, label: 'Herramienta' },
  Business: { Icon: BusinessOutlined, label: 'Empresa' },
  CalendarMonth: { Icon: CalendarMonthOutlined, label: 'Calendario' },
  Category: { Icon: CategoryOutlined, label: 'Categoría' },
  Chat: { Icon: ChatOutlined, label: 'Mensajes' },
  Cloud: { Icon: CloudOutlined, label: 'Nube' },
  Dashboard: { Icon: DashboardOutlined, label: 'Tablero' },
  Description: { Icon: DescriptionOutlined, label: 'Documento' },
  Event: { Icon: EventOutlined, label: 'Evento' },
  Extension: { Icon: ExtensionOutlined, label: 'Extensión' },
  Folder: { Icon: FolderOutlined, label: 'Carpeta' },
  Group: { Icon: GroupOutlined, label: 'Grupo' },
  Help: { Icon: HelpOutlineOutlined, label: 'Ayuda' },
  History: { Icon: HistoryOutlined, label: 'Historial' },
  Home: { Icon: HomeOutlined, label: 'Inicio' },
  Inventory: { Icon: InventoryOutlined, label: 'Inventario' },
  Key: { Icon: KeyOutlined, label: 'Llave' },
  LocalShipping: { Icon: LocalShippingOutlined, label: 'Envíos' },
  Lock: { Icon: LockOutlined, label: 'Candado' },
  Mail: { Icon: MailOutlined, label: 'Correo' },
  Map: { Icon: MapOutlined, label: 'Mapa' },
  Notifications: { Icon: NotificationsOutlined, label: 'Notificaciones' },
  People: { Icon: PeopleOutlined, label: 'Personas' },
  Person: { Icon: PersonOutlined, label: 'Persona' },
  Public: { Icon: PublicOutlined, label: 'Mundo' },
  Receipt: { Icon: ReceiptOutlined, label: 'Recibo' },
  School: { Icon: SchoolOutlined, label: 'Capacitación' },
  Security: { Icon: SecurityOutlined, label: 'Seguridad' },
  Settings: { Icon: SettingsOutlined, label: 'Configuración' },
  ShoppingCart: { Icon: ShoppingCartOutlined, label: 'Compras' },
  Storage: { Icon: StorageOutlined, label: 'Base de datos' },
  Store: { Icon: StoreOutlined, label: 'Tienda' },
  Task: { Icon: TaskOutlined, label: 'Tarea' },
  Tune: { Icon: TuneOutlined, label: 'Ajustes' },
  ViewModule: { Icon: ViewModuleOutlined, label: 'Módulos' },
  Work: { Icon: WorkOutlined, label: 'Trabajo' },
} satisfies Record<ContractIcon, { Icon: ComponentType<SvgIconProps>; label: string }>;

export type ModuleIcon = keyof typeof MODULE_ICONS;

export const isModuleIcon = (value: string): value is ModuleIcon => Object.hasOwn(MODULE_ICONS, value);

interface ModuleIconGlyphProps extends SvgIconProps {
  icon: ModuleIcon | null;
}

/** Dibuja el icono de un módulo; sin icono, uno genérico. Es decorativo: el nombre va al lado. */
export function ModuleIconGlyph({ icon, ...props }: ModuleIconGlyphProps) {
  const { Icon } = icon ? MODULE_ICONS[icon] : { Icon: ViewModuleOutlined };
  return <Icon aria-hidden {...props} />;
}
