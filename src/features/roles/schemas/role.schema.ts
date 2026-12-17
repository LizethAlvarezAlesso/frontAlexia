import { z } from 'zod';
import { ROLE_CODE_MAX_LENGTH, ROLE_CODE_PATTERN, ROLE_DESCRIPTION_MAX_LENGTH, ROLE_NAME_MAX_LENGTH } from '../constants';

/** Reglas del formulario de roles. Las que protegen son las del backend. */
export const roleSchema = z.object({
  name: z.string().trim().min(1, 'Escribe el nombre').max(ROLE_NAME_MAX_LENGTH, `Máximo ${ROLE_NAME_MAX_LENGTH} caracteres`),
  code: z
    .string()
    .trim()
    .min(2, 'Mínimo 2 caracteres')
    .max(ROLE_CODE_MAX_LENGTH, `Máximo ${ROLE_CODE_MAX_LENGTH} caracteres`)
    .regex(ROLE_CODE_PATTERN, 'Usa minúsculas, números y guiones bajos; empieza con una letra'),
  description: z.string().trim().max(ROLE_DESCRIPTION_MAX_LENGTH, `Máximo ${ROLE_DESCRIPTION_MAX_LENGTH} caracteres`),
  isActive: z.boolean(),
  permissionIds: z.array(z.number().int().positive()),
});

export type RoleFormValues = z.infer<typeof roleSchema>;

export const roleFormDefaults: RoleFormValues = {
  name: '',
  code: '',
  description: '',
  isActive: true,
  permissionIds: [],
};
