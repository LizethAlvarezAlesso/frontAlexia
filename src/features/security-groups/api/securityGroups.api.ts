import { env } from '@shared/config';
import { securityGroupsHttp } from './securityGroups.http';
import type { SecurityGroupsRepository } from './securityGroups.repository';
import { securityGroupsUnavailable } from './securityGroups.unavailable';

/** Aquí se decide el origen de datos; el resto de la feature no se entera. */
export const securityGroupsApi: SecurityGroupsRepository = env.useMocks ? securityGroupsUnavailable : securityGroupsHttp;
