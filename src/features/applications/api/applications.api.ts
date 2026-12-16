import { env } from '@shared/config';
import { applicationsMock } from './applications.mock';
import { applicationsPending } from './applications.pending';
import type { ApplicationsRepository } from './applications.repository';

/** Aquí se decide el origen de datos; el resto de la feature no se entera. */
export const applicationsApi: ApplicationsRepository = env.useMocks ? applicationsMock : applicationsPending;
