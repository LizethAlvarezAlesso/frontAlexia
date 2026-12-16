import Box from '@mui/material/Box';
import { ModuleErrorFallback } from '@layouts/AdminLayout';

/** Error fuera de un módulo: no hay layout que lo contenga, así que ocupa la pantalla. */
export function RootErrorFallback() {
  return (
    <Box component="main" sx={{ display: 'grid', placeItems: 'center', minHeight: '100dvh', p: 2 }}>
      <ModuleErrorFallback />
    </Box>
  );
}
