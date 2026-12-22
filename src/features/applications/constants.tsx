import type { ReactNode } from 'react';
import AdminPanelSettingsOutlined from '@mui/icons-material/AdminPanelSettingsOutlined';
import AssessmentOutlined from '@mui/icons-material/AssessmentOutlined';
import BusinessCenterOutlined from '@mui/icons-material/BusinessCenterOutlined';
import InsightsOutlined from '@mui/icons-material/InsightsOutlined';
import SmartToyOutlined from '@mui/icons-material/SmartToyOutlined';
import type { StatusTone } from '@shared/ui';
import type { ApplicationCategory, ApplicationStatus } from './types';

export const CATEGORIES: Record<ApplicationCategory, { label: string; icon: ReactNode }> = {
  management: { label: 'Gestión empresarial', icon: <BusinessCenterOutlined /> },
  'business-intelligence': { label: 'Business Intelligence', icon: <InsightsOutlined /> },
  ai: { label: 'Agentes de IA', icon: <SmartToyOutlined /> },
  reports: { label: 'Reportes', icon: <AssessmentOutlined /> },
  administration: { label: 'Administración', icon: <AdminPanelSettingsOutlined /> },
};

export const STATUSES: Record<ApplicationStatus, { label: string; tone: StatusTone }> = {
  available: { label: 'Disponible', tone: 'success' },
  maintenance: { label: 'En mantenimiento', tone: 'warning' },
  'coming-soon': { label: 'Próximamente', tone: 'neutral' },
};
