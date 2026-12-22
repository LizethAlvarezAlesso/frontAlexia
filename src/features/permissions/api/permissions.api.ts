import { env } from '@shared/config';
import { permissionsHttp } from './permissions.http';
import { permissionsMock } from './permissions.mock';
import type { PermissionsRepository } from './permissions.repository';

/** Aquí se decide el origen de datos; el resto de la feature no se entera. */
export const permissionsApi: PermissionsRepository = env.useMocks ? permissionsMock : permissionsHttp;
