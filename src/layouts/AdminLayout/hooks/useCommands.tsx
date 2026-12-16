import DarkModeOutlined from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlined from '@mui/icons-material/LightModeOutlined';
import Logout from '@mui/icons-material/Logout';
import MenuOpenOutlined from '@mui/icons-material/MenuOpenOutlined';
import TuneOutlined from '@mui/icons-material/TuneOutlined';
import { useColorScheme } from '@mui/material/styles';
import { useNavigate } from 'react-router';
import { useAuth } from '@features/auth';
import type { Command } from '../types/command.types';
import type { NavigationSection } from '../types/navigation.types';
import { getNavigationLinks } from '../utils/navigation.utils';

interface UseCommandsOptions {
  /** Menú ya filtrado por permisos: el buscador nunca ofrece más de lo que el menú muestra. */
  sections: NavigationSection[];
  onToggleMenu: () => void;
  onOpenPreferences: () => void;
}

export function useCommands({ sections, onToggleMenu, onOpenPreferences }: UseCommandsOptions): Command[] {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { mode, systemMode, setMode } = useColorScheme();
  const isDark = (mode === 'system' ? systemMode : mode) === 'dark';

  const pages = sections.flatMap((section) =>
    getNavigationLinks(section.items).map(
      ({ id, label, icon, path }): Command => ({
        id: `page-${id}`,
        label,
        icon,
        group: 'Páginas',
        hint: section.label,
        run: () => void navigate(path),
      }),
    ),
  );

  return [
    ...pages,
    {
      id: 'toggle-theme',
      label: isDark ? 'Usar tema claro' : 'Usar tema oscuro',
      icon: isDark ? <LightModeOutlined /> : <DarkModeOutlined />,
      group: 'Acciones',
      keywords: 'apariencia modo color',
      run: () => setMode(isDark ? 'light' : 'dark'),
    },
    {
      id: 'toggle-menu',
      label: 'Expandir o contraer el menú',
      icon: <MenuOpenOutlined />,
      group: 'Acciones',
      keywords: 'sidebar lateral navegación',
      run: onToggleMenu,
    },
    {
      id: 'preferences',
      label: 'Abrir preferencias',
      icon: <TuneOutlined />,
      group: 'Acciones',
      run: onOpenPreferences,
    },
    { id: 'logout', label: 'Cerrar sesión', icon: <Logout />, group: 'Acciones', keywords: 'salir', run: logout },
  ];
}
