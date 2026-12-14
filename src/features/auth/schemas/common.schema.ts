import { z } from 'zod';

const EMAIL_MAX_LENGTH = 254;

export const emailSchema = z
  .string()
  .trim()
  .min(1, 'Ingresa tu correo electrónico')
  .max(EMAIL_MAX_LENGTH, 'El correo es demasiado largo')
  .pipe(z.email('Ingresa un correo electrónico válido, por ejemplo nombre@empresa.com'));
