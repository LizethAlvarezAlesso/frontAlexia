import NavigateNext from '@mui/icons-material/NavigateNext';
import Link from '@mui/material/Link';
import MuiBreadcrumbs from '@mui/material/Breadcrumbs';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router';

export interface BreadcrumbItem {
  label: string;
  /** Sin ruta, se muestra como texto. El último elemento siempre es la página actual. */
  to?: string;
}

export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <MuiBreadcrumbs aria-label="Ruta de navegación" separator={<NavigateNext fontSize="small" />}>
      {items.map(({ label, to }, index) => {
        const isCurrent = index === items.length - 1;
        return isCurrent || !to ? (
          <Typography
            key={label}
            variant="body2"
            aria-current={isCurrent ? 'page' : undefined}
            sx={{ fontWeight: isCurrent ? 600 : 400, color: isCurrent ? 'text.primary' : 'text.secondary' }}
          >
            {label}
          </Typography>
        ) : (
          <Link key={label} component={RouterLink} to={to} variant="body2" sx={{ display: 'inline-block', py: 0.5, color: 'text.secondary', fontWeight: 400 }}>
            {label}
          </Link>
        );
      })}
    </MuiBreadcrumbs>
  );
}
