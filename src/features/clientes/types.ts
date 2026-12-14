export type ClienteEstatus = 'prospecto' | 'activo' | 'inactivo';

export interface Cliente {
  id: string;
  nombre: string;
  email: string;
  telefono?: string;
  estatus: ClienteEstatus;
  creadoEn: string; // ISO
}
