import MenuIcon from '@mui/icons-material/Menu';
import MenuOpenOutlined from '@mui/icons-material/MenuOpenOutlined';
import Search from '@mui/icons-material/Search';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import type { Theme } from '@mui/material/styles';
import { NotificationMenu } from '@features/notifications';
import { AlexiaLogo, Breadcrumbs, type BreadcrumbItem } from '@shared/ui';
import { UserMenu } from './UserMenu';

const SHORTCUT = /mac|iphone|ipad/i.test(navigator.userAgent) ? '⌘ K' : 'Ctrl K';

const touchTarget = (theme: Theme) => ({
  width: theme.alexia.layout.touchTarget,
  height: theme.alexia.layout.touchTarget,
});

interface AdminHeaderProps {
  breadcrumbs: BreadcrumbItem[];
  isMenuExpanded: boolean;
  onToggleMenu: () => void;
  onOpenSearch: () => void;
  onOpenPreferences: () => void;
}

export function AdminHeader({
  breadcrumbs,
  isMenuExpanded,
  onToggleMenu,
  onOpenSearch,
  onOpenPreferences,
}: AdminHeaderProps) {
  const menuLabel = isMenuExpanded ? 'Contraer menú' : 'Expandir menú';

  return (
    <Box
      component="header"
      sx={(theme) => ({
        position: 'sticky',
        top: 0,
        zIndex: 'appBar',
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        height: theme.alexia.layout.headerHeight,
        px: { xs: 1, sm: 2 },
        borderBottom: 1,
        borderColor: 'divider',
        bgcolor: 'background.paper',
      })}
    >
      <Tooltip title={menuLabel}>
        <IconButton aria-label={menuLabel} aria-expanded={isMenuExpanded} onClick={onToggleMenu} sx={touchTarget}>
          {isMenuExpanded ? <MenuOpenOutlined /> : <MenuIcon />}
        </IconButton>
      </Tooltip>

      <Box sx={{ display: { xs: 'flex', sm: 'none' } }}>
        <AlexiaLogo size="sm" />
      </Box>
      <Box sx={{ display: { xs: 'none', sm: 'block' }, minWidth: 0 }}>
        <Breadcrumbs items={breadcrumbs} />
      </Box>

      <Box sx={{ flexGrow: 1 }} />

      <ButtonBase
        onClick={onOpenSearch}
        aria-keyshortcuts="Control+K Meta+K"
        sx={(theme) => ({
          display: { xs: 'none', md: 'flex' },
          justifyContent: 'flex-start',
          gap: 1,
          width: 280,
          height: 40,
          px: 1.5,
          border: 1,
          borderColor: 'divider',
          borderRadius: `${theme.alexia.radius.sm}px`,
          bgcolor: 'background.default',
          color: 'text.secondary',
          typography: 'body2',
          transition: theme.transitions.create('border-color', { duration: theme.alexia.motion.duration.hover }),
          '&:hover': { borderColor: 'primary.light' },
          '&.Mui-focusVisible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: 2 },
        })}
      >
        <Search fontSize="small" />
        Buscar
        <Box component="kbd" aria-hidden sx={{ ml: 'auto', font: 'inherit', typography: 'caption' }}>
          {SHORTCUT}
        </Box>
      </ButtonBase>
      <Tooltip title="Buscar">
        <IconButton aria-label="Buscar" onClick={onOpenSearch} sx={[touchTarget, { display: { md: 'none' } }]}>
          <Search />
        </IconButton>
      </Tooltip>

      <NotificationMenu />
      <UserMenu onOpenPreferences={onOpenPreferences} />
    </Box>
  );
}
