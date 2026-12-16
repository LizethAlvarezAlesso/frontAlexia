import { env } from '@shared/config';
import { rolesHttp } from './roles.http';
import { rolesMock } from './roles.mock';
import type { RolesRepository } from './roles.repository';

/** Aquí se decide el origen de datos; el resto de la feature no se entera. */
export const rolesApi: RolesRepository = env.useMocks ? rolesMock : rolesHttp;
