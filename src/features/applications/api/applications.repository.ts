import type { Application } from '../types';

export interface ApplicationsRepository {
  list(): Promise<Application[]>;
}
