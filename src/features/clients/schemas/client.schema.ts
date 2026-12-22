import { z } from 'zod';

/** Única fuente de verdad de las reglas de validación de un cliente. */
export const clientSchema = z.object({
  name: z.string().trim().min(3, 'Mínimo 3 caracteres').max(120),
  email: z.email('Correo no válido'),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9 +()-]{0,20}$/, 'Teléfono no válido')
    .optional(),
  status: z.enum(['prospect', 'active', 'inactive']),
});

export type ClientFormValues = z.infer<typeof clientSchema>;

export const clientFormDefaults: ClientFormValues = {
  name: '',
  email: '',
  phone: '',
  status: 'prospect',
};
