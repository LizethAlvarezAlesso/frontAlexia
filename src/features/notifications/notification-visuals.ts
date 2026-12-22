import type SvgIcon from '@mui/material/SvgIcon';
import BuildOutlined from '@mui/icons-material/BuildOutlined';
import CheckCircleOutlined from '@mui/icons-material/CheckCircleOutlined';
import DescriptionOutlined from '@mui/icons-material/DescriptionOutlined';
import ErrorOutlineOutlined from '@mui/icons-material/ErrorOutlineOutlined';
import InfoOutlined from '@mui/icons-material/InfoOutlined';
import ShieldOutlined from '@mui/icons-material/ShieldOutlined';
import WarningAmberOutlined from '@mui/icons-material/WarningAmberOutlined';
import type { AppNotification, NotificationKind } from './types';

type IconComponent = typeof SvgIcon;

/** Tono del Theme: el color sale siempre de la paleta activa (modo y paleta corporativa). */
export type NotificationTone = 'primary' | 'success' | 'warning' | 'error';

type NotificationCategory = 'security' | 'success' | 'report' | 'warning' | 'error' | 'info' | 'maintenance';

const CATEGORY_ICONS: Record<NotificationCategory, IconComponent> = {
  security: ShieldOutlined,
  success: CheckCircleOutlined,
  report: DescriptionOutlined,
  warning: WarningAmberOutlined,
  error: ErrorOutlineOutlined,
  info: InfoOutlined,
  maintenance: BuildOutlined,
};

/**
 * Categoría visual por código de tipo del backend (`notification_types.code`). Solo decide el
 * ícono: un tipo nuevo sin entrada usa el de su severidad, así que agregar tipos no exige tocar
 * componentes.
 */
const TYPE_CATEGORIES: Readonly<Record<string, NotificationCategory>> = {
  ROLES_CHANGED: 'security',
  SECURITY_GROUP_MEMBER_ADDED: 'security',
  SECURITY_GROUP_ADMIN_APPOINTED: 'security',
};

const KIND_VISUALS: Record<NotificationKind, { category: NotificationCategory; tone: NotificationTone; label: string }> = {
  info: { category: 'info', tone: 'primary', label: 'Información' },
  success: { category: 'success', tone: 'success', label: 'Completado' },
  warning: { category: 'warning', tone: 'warning', label: 'Aviso' },
  error: { category: 'error', tone: 'error', label: 'Alerta' },
};

export interface NotificationVisual {
  Icon: IconComponent;
  /** El color comunica la severidad; la etiqueta la dice también para lectores de pantalla. */
  tone: NotificationTone;
  label: string;
}

/** Ícono por tipo (o por severidad si el tipo es desconocido) y color por severidad. */
export function notificationVisual({ type, kind }: Pick<AppNotification, 'type' | 'kind'>): NotificationVisual {
  const byKind = KIND_VISUALS[kind] ?? KIND_VISUALS.info;
  const category = TYPE_CATEGORIES[type] ?? byKind.category;
  return { Icon: CATEGORY_ICONS[category], tone: byKind.tone, label: byKind.label };
}
