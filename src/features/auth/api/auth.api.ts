import { env } from '@shared/config';
import { authHttp } from './auth.http';
import { authMock } from './auth.mock';
import type { AuthRepository } from './auth.repository';

/** Aquí se decide el origen de datos; el resto de la feature no se entera. */
export const authApi: AuthRepository = env.useMocks ? authMock : authHttp;

export const isAuthMock = env.useMocks;
