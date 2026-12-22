import { z } from 'zod';
import { DESCRIPTION_MAX_LENGTH, NAME_MAX_LENGTH, SLUG_MAX_LENGTH, SLUG_PATTERN } from '../constants';
import { isModuleIcon } from '../icons';

/** Reglas del formulario de módulos. Las que protegen son las del backend. */
export const moduleSchema = z.object({
  name: z.string().trim().min(1, 'Escribe el nombre').max(NAME_MAX_LENGTH, `Máximo ${NAME_MAX_LENGTH} caracteres`),
  type: z.enum(['GROUP', 'PAGE']),
  /** Vacío: módulo de primer nivel. */
  parentId: z.string(),
  slug: z
    .string()
    .trim()
    .min(1, 'Escribe la ruta')
    .max(SLUG_MAX_LENGTH, `Máximo ${SLUG_MAX_LENGTH} caracteres`)
    .regex(SLUG_PATTERN, 'Usa minúsculas, números y guiones, sin espacios ni acentos'),
  /** Vacío: sin icono. */
  icon: z.string().refine((value): boolean => value === '' || isModuleIcon(value), 'Elige un icono de la lista'),
  description: z.string().trim().max(DESCRIPTION_MAX_LENGTH, `Máximo ${DESCRIPTION_MAX_LENGTH} caracteres`),
  /** Vacío: al final de su nivel. */
  sortOrder: z.string().trim().regex(/^\d{0,5}$/, 'Escribe un número entero'),
  isVisible: z.boolean(),
  isActive: z.boolean(),
});

export type ModuleFormValues = z.infer<typeof moduleSchema>;

export const moduleFormDefaults: ModuleFormValues = {
  name: '',
  type: 'PAGE',
  parentId: '',
  slug: '',
  icon: '',
  description: '',
  sortOrder: '',
  isVisible: true,
  isActive: true,
};
