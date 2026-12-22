import { env } from '@shared/config';
import { usersMock } from './users.mock';
import { usersHttp } from './users.http';
import type { UsersRepository } from './users.repository';

/** Aquí se decide el origen de datos; el resto de la feature no se entera. */
export const usersApi: UsersRepository = env.useMocks ? usersMock : usersHttp;
