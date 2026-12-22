import { z } from 'zod';
import {
  TEMPORARY_PASSWORD_MAX_LENGTH,
  TEMPORARY_PASSWORD_MIN_LENGTH,
  USER_EMAIL_MAX_LENGTH,
  USER_NAME_MAX_LENGTH,
  USERNAME_PATTERN,
} from '../constants';

const personName = (empty: string) =>
  z.string().trim().min(1, empty).max(USER_NAME_MAX_LENGTH, `Máximo ${USER_NAME_MAX_LENGTH} caracteres`);

export const temporaryPasswordSchema = z
  .string()
  .min(TEMPORARY_PASSWORD_MIN_LENGTH, `Usa al menos ${TEMPORARY_PASSWORD_MIN_LENGTH} caracteres`)
  .max(TEMPORARY_PASSWORD_MAX_LENGTH, `Máximo ${TEMPORARY_PASSWORD_MAX_LENGTH} caracteres`)
  .refine((value) => value.trim() === value, 'Quita los espacios del inicio y del final');

/** Reglas del formulario de usuarios. Las que protegen son las del backend. */
export const userSchema = z.object({
  firstName: personName('Escribe el nombre'),
  lastName: personName('Escribe los apellidos'),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(USER_EMAIL_MAX_LENGTH, `Máximo ${USER_EMAIL_MAX_LENGTH} caracteres`)
    .pipe(z.email('Escribe un correo válido, como nombre@empresa.com')),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(USERNAME_PATTERN, 'De 3 a 64 caracteres: letras, números, punto, guion o guion bajo'),
});

/** Roles del alta: opcionales, como máximo 20 (límite del backend). */
const roleIdsSchema = z.array(z.number().int().positive()).max(20, 'Elige como máximo 20 roles');

export const newUserSchema = userSchema.extend({ temporaryPassword: temporaryPasswordSchema, roleIds: roleIdsSchema });

/** Edición: mismo formulario, sin contraseña; los roles se guardan aparte (módulo de Permisos). */
export const editUserSchema = userSchema.extend({ temporaryPassword: z.string(), roleIds: roleIdsSchema });

export const temporaryPasswordFormSchema = z.object({ temporaryPassword: temporaryPasswordSchema });

export type UserFormValues = z.infer<typeof userSchema>;
export type NewUserFormValues = z.infer<typeof newUserSchema>;
export type TemporaryPasswordValues = z.infer<typeof temporaryPasswordFormSchema>;
