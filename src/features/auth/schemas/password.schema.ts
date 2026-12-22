import { z } from 'zod';
import { isCommonOrRepetitive, PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from '../utils/password.utils';
import { emailSchema } from './common.schema';

/** Contraseña nueva: longitud, sin reglas de composición. Se permiten espacios y cualquier carácter. */
export const newPasswordSchema = z
  .string()
  .min(1, 'Ingresa una contraseña')
  .min(PASSWORD_MIN_LENGTH, `Usa al menos ${PASSWORD_MIN_LENGTH} caracteres. Una frase de varias palabras funciona bien.`)
  .max(PASSWORD_MAX_LENGTH, `Usa como máximo ${PASSWORD_MAX_LENGTH} caracteres`)
  .refine((password) => !isCommonOrRepetitive(password), 'Esta contraseña es muy común o repetitiva. Prueba con una frase.');

export const confirmPasswordSchema = z.string().min(1, 'Confirma tu contraseña');

const PASSWORD_MISMATCH = { message: 'Las contraseñas no coinciden', path: ['confirmPassword'] };

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z
  .object({
    password: newPasswordSchema,
    confirmPassword: confirmPasswordSchema,
  })
  .refine((values) => values.password === values.confirmPassword, PASSWORD_MISMATCH);

/** Cambio de la propia contraseña: la actual, la nueva (distinta) y su confirmación. */
export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Escribe tu contraseña actual'),
    password: newPasswordSchema,
    confirmPassword: confirmPasswordSchema,
  })
  .refine((values) => values.password === values.confirmPassword, PASSWORD_MISMATCH)
  .refine((values) => values.password !== values.currentPassword, {
    message: 'Elige una contraseña distinta de la actual',
    path: ['password'],
  });

export type ChangePasswordValues = z.infer<typeof changePasswordSchema>;
export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;
export { PASSWORD_MISMATCH };
