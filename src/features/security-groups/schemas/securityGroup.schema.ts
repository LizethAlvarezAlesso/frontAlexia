import { z } from 'zod';
import {
  ACCOUNT_EMAIL_MAX_LENGTH,
  ACCOUNT_NAME_MAX_LENGTH,
  ACCOUNT_USERNAME_PATTERN,
  CUSTOM_ROLE_CODE_MAX_LENGTH,
  EXCEPTION_REASON_MAX_LENGTH,
  EXCEPTION_REASON_MIN_LENGTH,
  GROUP_CODE_MAX_LENGTH,
  GROUP_CODE_PATTERN,
  GROUP_DESCRIPTION_MAX_LENGTH,
  GROUP_NAME_MAX_LENGTH,
  TEMPORARY_PASSWORD_MAX_LENGTH,
  TEMPORARY_PASSWORD_MIN_LENGTH,
} from '../constants';

/** Reglas de los formularios. Las que protegen son las del backend; estas evitan viajes inútiles. */
const name = z
  .string()
  .trim()
  .min(1, 'Escribe el nombre')
  .max(GROUP_NAME_MAX_LENGTH, `Máximo ${GROUP_NAME_MAX_LENGTH} caracteres`);
const description = z
  .string()
  .trim()
  .max(GROUP_DESCRIPTION_MAX_LENGTH, `Máximo ${GROUP_DESCRIPTION_MAX_LENGTH} caracteres`);
const code = (max: number) =>
  z
    .string()
    .trim()
    .min(2, 'Mínimo 2 caracteres')
    .max(max, `Máximo ${max} caracteres`)
    .regex(GROUP_CODE_PATTERN, 'Usa minúsculas, números y guiones bajos; empieza con una letra');

export const groupSchema = z.object({
  name,
  code: code(GROUP_CODE_MAX_LENGTH),
  description,
  isActive: z.boolean(),
});
export type GroupFormValues = z.infer<typeof groupSchema>;
export const groupFormDefaults: GroupFormValues = { name: '', code: '', description: '', isActive: true };

const personName = (empty: string) =>
  z.string().trim().min(1, empty).max(ACCOUNT_NAME_MAX_LENGTH, `Máximo ${ACCOUNT_NAME_MAX_LENGTH} caracteres`);

/** Cuenta nueva del grupo: mismas reglas que el alta de usuarios (las que protegen son del backend). */
export const memberAccountSchema = z.object({
  firstName: personName('Escribe el nombre'),
  lastName: personName('Escribe los apellidos'),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(ACCOUNT_EMAIL_MAX_LENGTH, `Máximo ${ACCOUNT_EMAIL_MAX_LENGTH} caracteres`)
    .pipe(z.email('Escribe un correo válido, como nombre@empresa.com')),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(ACCOUNT_USERNAME_PATTERN, 'De 3 a 64 caracteres: letras, números, punto, guion o guion bajo'),
  temporaryPassword: z
    .string()
    .min(TEMPORARY_PASSWORD_MIN_LENGTH, `Usa al menos ${TEMPORARY_PASSWORD_MIN_LENGTH} caracteres`)
    .max(TEMPORARY_PASSWORD_MAX_LENGTH, `Máximo ${TEMPORARY_PASSWORD_MAX_LENGTH} caracteres`)
    .refine((value) => value.trim() === value, 'Quita los espacios del inicio y del final'),
});
export type MemberAccountFormValues = z.infer<typeof memberAccountSchema>;
export const memberAccountDefaults: MemberAccountFormValues = {
  firstName: '',
  lastName: '',
  email: '',
  username: '',
  temporaryPassword: '',
};

export const customRoleSchema = z.object({
  name,
  code: code(CUSTOM_ROLE_CODE_MAX_LENGTH),
  description,
  isActive: z.boolean(),
  permissionIds: z.array(z.number().int().positive()),
});
export type CustomRoleFormValues = z.infer<typeof customRoleSchema>;
export const customRoleFormDefaults: CustomRoleFormValues = {
  name: '',
  code: '',
  description: '',
  isActive: true,
  permissionIds: [],
};

/** Fecha opcional `YYYY-MM-DD` que, si se indica, debe ser posterior a hoy. */
const futureDate = z
  .string()
  .refine((value) => value === '' || /^\d{4}-\d{2}-\d{2}$/.test(value), 'Fecha no válida')
  .refine((value) => value === '' || endOfDay(value).getTime() > Date.now(), 'Elige una fecha futura');

export const exceptionSchema = z.object({
  effect: z.enum(['ALLOW', 'DENY']),
  reason: z
    .string()
    .trim()
    .min(EXCEPTION_REASON_MIN_LENGTH, `Explica el motivo (mínimo ${EXCEPTION_REASON_MIN_LENGTH} caracteres)`)
    .max(EXCEPTION_REASON_MAX_LENGTH, `Máximo ${EXCEPTION_REASON_MAX_LENGTH} caracteres`),
  validUntil: futureDate,
});
export type ExceptionFormValues = z.infer<typeof exceptionSchema>;

export const adminSchema = z.object({
  userId: z.number({ error: 'Elige a un integrante' }).int().positive('Elige a un integrante'),
  validUntil: futureDate,
});
export type AdminFormValues = z.infer<typeof adminSchema>;

/** El último instante del día elegido, en la zona horaria de la persona. */
export function endOfDay(date: string): Date {
  const [year = 0, month = 1, day = 1] = date.split('-').map(Number);
  return new Date(year, month - 1, day, 23, 59, 59, 999);
}

/** `YYYY-MM-DD` → ISO 8601, o `null` si no vence. */
export const toValidUntil = (date: string): string | null => (date === '' ? null : endOfDay(date).toISOString());

/** ISO 8601 → `YYYY-MM-DD` local, para un campo de fecha. */
export function toDateInput(iso: string | null): string {
  if (iso === null) return '';
  const value = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`;
}
