import { z } from 'zod';

/** Única fuente de verdad de las reglas de validación de un cliente. */
export const clienteSchema = z.object({
  nombre: z.string().trim().min(3, 'Mínimo 3 caracteres').max(120),
  email: z.email('Correo no válido'),
  telefono: z
    .string()
    .trim()
    .regex(/^[0-9 +()-]{0,20}$/, 'Teléfono no válido')
    .optional(),
  estatus: z.enum(['prospecto', 'activo', 'inactivo']),
});

export type ClienteFormValues = z.infer<typeof clienteSchema>;

export const clienteFormDefaults: ClienteFormValues = {
  nombre: '',
  email: '',
  telefono: '',
  estatus: 'prospecto',
};
