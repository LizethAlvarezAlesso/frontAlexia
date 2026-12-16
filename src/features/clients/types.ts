export type ClientStatus = 'prospect' | 'active' | 'inactive';

export interface Client {
  id: string;
  name: string;
  email: string;
  phone?: string;
  status: ClientStatus;
  /** ISO 8601 */
  createdAt: string;
}
