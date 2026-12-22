import { z } from 'zod';
import {
  ACCESS_ACTION,
  ACTION_MAX_LENGTH,
  ACTION_PATTERN,
  PERMISSION_DESCRIPTION_MAX_LENGTH,
  PERMISSION_NAME_MAX_LENGTH,
  REASON_MAX_LENGTH,
  REASON_MIN_LENGTH,
} from '../constants';

/** Reglas del formulario de permisos. Las que protegen son las del backend. */
export const permissionSchema = z.object({
  moduleId: z.string().min(1, 'Elige el módulo'),
  name: z
    .string()
    .trim()
    .min(1, 'Escribe el nombre')
    .max(PERMISSION_NAME_MAX_LENGTH, `Máximo ${PERMISSION_NAME_MAX_LENGTH} caracteres`),
  action: z
    .string()
    .trim()
    .min(2, 'Mínimo 2 caracteres')
    .max(ACTION_MAX_LENGTH, `Máximo ${ACTION_MAX_LENGTH} caracteres`)
    .regex(ACTION_PATTERN, 'Usa minúsculas, números y guiones bajos; empieza con una letra')
    .refine((value): boolean => value !== ACCESS_ACTION, 'La acción «access» se crea con el módulo'),
  description: z
    .string()
    .trim()
    .max(PERMISSION_DESCRIPTION_MAX_LENGTH, `Máximo ${PERMISSION_DESCRIPTION_MAX_LENGTH} caracteres`),
  isActive: z.boolean(),
});

export type PermissionFormValues = z.infer<typeof permissionSchema>;

export const permissionFormDefaults: PermissionFormValues = {
  moduleId: '',
  name: '',
  action: '',
  description: '',
  isActive: true,
};

/** Excepción de una persona. `validUntil` es una fecha `AAAA-MM-DD` o vacío. */
export const exceptionSchema = z.object({
  effect: z.enum(['ALLOW', 'DENY']),
  reason: z
    .string()
    .trim()
    .min(REASON_MIN_LENGTH, `Explica el motivo (mínimo ${REASON_MIN_LENGTH} caracteres)`)
    .max(REASON_MAX_LENGTH, `Máximo ${REASON_MAX_LENGTH} caracteres`),
  validUntil: z
    .string()
    .refine((value): boolean => value === '' || /^\d{4}-\d{2}-\d{2}$/.test(value), 'Fecha no válida')
    .refine(
      (value): boolean => value === '' || new Date(`${value}T23:59:59`) > new Date(),
      'Usa una fecha futura',
    ),
});

export type ExceptionFormValues = z.infer<typeof exceptionSchema>;

/** Fin del día elegido, en la zona horaria de quien edita. */
export const endOfDayIso = (date: string) => (date === '' ? null : new Date(`${date}T23:59:59`).toISOString());
