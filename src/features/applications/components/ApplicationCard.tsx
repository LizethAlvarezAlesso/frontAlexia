import type { ReactNode } from 'react';
import ArrowForward from '@mui/icons-material/ArrowForward';
import OpenInNew from '@mui/icons-material/OpenInNew';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Link } from 'react-router';
import { CanAccess } from '@features/auth';
import { StatusChip } from '@shared/ui';
import { CATEGORIES, STATUSES } from '../constants';
import type { Application } from '../types';
import { resolveApplicationLink } from '../utils/href.utils';

interface ApplicationCardProps extends Application {
  /** Por defecto, el icono de la categoría. */
  icon?: ReactNode;
  /** Aviso al abrir, p. ej. para registrar el uso. La navegación la hace el enlace. */
  onOpen?: (id: string) => void;
}

export function ApplicationCard({
  id,
  name,
  description,
  category,
  status,
  href,
  requiredPermissions,
  icon = CATEGORIES[category].icon,
  onOpen,
}: ApplicationCardProps) {
  const link = status === 'available' ? resolveApplicationLink(href) : null;

  const content = (
    <Stack sx={{ height: '100%', p: 2.5, gap: 2 }}>
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'flex-start', gap: 1 }}>
        <Box
          aria-hidden
          sx={(theme) => ({
            display: 'grid',
            placeItems: 'center',
            width: 48,
            height: 48,
            borderRadius: `${theme.alexia.radius.md}px`,
            color: 'primary.main',
            bgcolor: theme.alpha((theme.vars ?? theme).palette.primary.main, 0.1),
          })}
        >
          {icon}
        </Box>
        <StatusChip {...STATUSES[status]} />
      </Stack>
      <Box sx={{ flexGrow: 1 }}>
        <Typography variant="h6" component="h2">
          {name}
        </Typography>
        <Typography variant="body2" sx={{ mt: 0.5, color: 'text.secondary' }}>
          {description}
        </Typography>
      </Box>
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          {CATEGORIES[category].label}
        </Typography>
        {link && (
          <Typography
            variant="subtitle2"
            component="span"
            sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, color: 'primary.main' }}
          >
            Abrir
            {link.isExternal ? <OpenInNew sx={{ fontSize: 16 }} /> : <ArrowForward sx={{ fontSize: 16 }} />}
          </Typography>
        )}
      </Stack>
    </Stack>
  );

  const renderCard = () => {
    if (!link) return <Card sx={{ height: '100%' }}>{content}</Card>;

    const linkProps = link.isExternal
      ? { component: 'a' as const, href: link.href, target: '_blank', rel: 'noopener noreferrer' }
      : { component: Link, to: link.href };
    return (
      <Card
        sx={(theme) => ({
          height: '100%',
          transition: theme.transitions.create(['border-color', 'box-shadow'], {
            duration: theme.alexia.motion.duration.hover,
          }),
          '&:hover': { borderColor: 'primary.light', boxShadow: theme.alexia.elevation.md },
        })}
      >
        <CardActionArea
          {...linkProps}
          aria-label={`Abrir ${name}${link.isExternal ? ' en una pestaña nueva' : ''}`}
          onClick={() => onOpen?.(id)}
          sx={{ height: '100%' }}
        >
          {content}
        </CardActionArea>
      </Card>
    );
  };

  return <CanAccess permission={requiredPermissions}>{renderCard()}</CanAccess>;
}
