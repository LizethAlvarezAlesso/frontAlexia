// API pública de la feature. Otras partes de la app solo importan desde aquí.
export { clientesRoutes } from './routes';
export { useClientes, useCliente, clientesKeys } from './api/clientes.queries';
export { ClienteEstatusChip } from './components/ClienteEstatusChip';
export type { Cliente, ClienteEstatus } from './types';
