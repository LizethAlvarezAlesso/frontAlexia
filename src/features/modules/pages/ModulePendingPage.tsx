import ConstructionOutlined from '@mui/icons-material/ConstructionOutlined';
import { EmptyState, ModulePageLayout } from '@shared/ui';
import type { NavigationEntry } from '../types';

/** Pantalla de un módulo que ya está en el catálogo pero cuyo código aún no se programa. */
export function ModulePendingPage({ module }: { module: NavigationEntry }) {
  return (
    <ModulePageLayout title={module.name}>
      <EmptyState
        icon={<ConstructionOutlined fontSize="large" />}
        title="Pantalla en construcción"
        description={`El módulo ya aparece en el menú y abre en ${module.route ?? ''}, pero su pantalla todavía no se ha programado.`}
      />
    </ModulePageLayout>
  );
}
