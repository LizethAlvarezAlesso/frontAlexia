import { env } from '@shared/config';
import { notificationsEmpty } from './notifications.empty';
import { notificationsMock } from './notifications.mock';
import type { NotificationsRepository } from './notifications.repository';

/** Aquí se decide el origen de datos; el resto de la feature no se entera. */
export const notificationsApi: NotificationsRepository = env.useMocks ? notificationsMock : notificationsEmpty;
