import { z } from 'zod';
import { emailSchema } from './common.schema';
import { confirmPasswordSchema, newPasswordSchema, PASSWORD_MISMATCH } from './password.schema';

const FULL_NAME_MAX_LENGTH = 120;

export const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(1, 'Ingresa tu nombre completo')
      .max(FULL_NAME_MAX_LENGTH, `Usa como máximo ${FULL_NAME_MAX_LENGTH} caracteres`),
    email: emailSchema,
    password: newPasswordSchema,
    confirmPassword: confirmPasswordSchema,
    acceptTerms: z.boolean().refine((accepted) => accepted, 'Acepta los términos y condiciones para continuar'),
  })
  .refine((values) => values.password === values.confirmPassword, PASSWORD_MISMATCH);

export type RegisterValues = z.infer<typeof registerSchema>;
