import { useState } from 'react';
import useMediaQuery from '@mui/material/useMediaQuery';
import type { Theme } from '@mui/material/styles';
import { usePersistentState } from '@shared/hooks';

const isBoolean = (value: unknown): value is boolean => typeof value === 'boolean';

/**
 * Comportamiento del menú lateral:
 * - xs: oculto; se abre como panel superpuesto.
 * - sm: riel de iconos; el botón abre el panel superpuesto.
 * - md: riel por defecto, se puede expandir.
 * - lg en adelante: expandido por defecto, se puede contraer.
 * La elección del usuario (md en adelante) se recuerda en el navegador.
 */
export function useAdminLayout() {
  const hasRail = useMediaQuery((theme: Theme) => theme.breakpoints.up('sm'), { noSsr: true });
  const canExpand = useMediaQuery((theme: Theme) => theme.breakpoints.up('md'), { noSsr: true });
  const isWide = useMediaQuery((theme: Theme) => theme.breakpoints.up('lg'), { noSsr: true });
  const [collapsedPreference, setCollapsedPreference] = usePersistentState('alexia.sidebar.collapsed', isBoolean);
  const [drawerRequested, setDrawerRequested] = useState(false);

  const isCollapsed = !canExpand || (collapsedPreference ?? !isWide);
  const isDrawerOpen = !canExpand && drawerRequested;

  return {
    hasRail,
    isCollapsed,
    isDrawerOpen,
    isMenuExpanded: canExpand ? !isCollapsed : isDrawerOpen,
    toggleMenu: () => (canExpand ? setCollapsedPreference(!isCollapsed) : setDrawerRequested(!drawerRequested)),
    closeDrawer: () => setDrawerRequested(false),
  };
}
