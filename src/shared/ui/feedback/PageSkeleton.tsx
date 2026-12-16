import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import { visuallyHidden } from '@shared/theme';

/** Silueta de un módulo mientras se descarga su código. */
export function PageSkeleton() {
  return (
    <Stack sx={{ gap: 3 }}>
      <Box role="status" sx={visuallyHidden}>
        Cargando página
      </Box>
      <Box aria-hidden>
        <Skeleton width={220} height={36} />
        <Skeleton width={320} sx={{ maxWidth: '100%' }} />
      </Box>
      <Skeleton aria-hidden variant="rounded" height={112} />
      <Skeleton aria-hidden variant="rounded" height={360} />
    </Stack>
  );
}
