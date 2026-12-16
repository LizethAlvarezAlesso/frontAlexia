import type { Permission } from '@shared/lib';

export type ApplicationCategory = 'management' | 'business-intelligence' | 'ai' | 'reports' | 'administration';
export type ApplicationStatus = 'available' | 'maintenance' | 'coming-soon';

export interface Application {
  id: string;
  name: string;
  description: string;
  category: ApplicationCategory;
  status: ApplicationStatus;
  /** Ruta interna (`/users`) o URL https. */
  href?: string;
  requiredPermissions?: Permission[];
}
