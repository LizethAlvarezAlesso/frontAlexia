import { z } from 'zod';
import { emailSchema } from './common.schema';

/**
 * El login NO aplica la política de creación de contraseñas:
 * cuentas existentes con contraseñas anteriores deben poder entrar.
 */
export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Ingresa tu contraseña'),
  rememberMe: z.boolean(),
});

export type LoginValues = z.infer<typeof loginSchema>;
