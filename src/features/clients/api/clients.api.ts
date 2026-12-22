import { env } from '@shared/config';
import { clientsHttp } from './clients.http';
import { clientsMock } from './clients.mock';
import type { ClientsRepository } from './clients.repository';

/** Aquí se decide el origen de datos; el resto de la feature no se entera. */
export const clientsApi: ClientsRepository = env.useMocks ? clientsMock : clientsHttp;
