import { env } from '@shared/config';
import { modulesHttp } from './modules.http';
import { modulesMock } from './modules.mock';
import type { ModulesRepository } from './modules.repository';

/** Aquí se decide el origen de datos; el resto de la feature no se entera. */
export const modulesApi: ModulesRepository = env.useMocks ? modulesMock : modulesHttp;
