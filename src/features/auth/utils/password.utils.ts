/**
 * Política inicial de contraseñas (sin MFA), alineada con NIST SP 800-63B:
 * longitud mínima, sin reglas arbitrarias de composición y bloqueo de contraseñas
 * comunes o repetitivas. Debe coincidir con la política definitiva del backend.
 */
export const PASSWORD_MIN_LENGTH = 15;
export const PASSWORD_MAX_LENGTH = 128;
const STRONG_LENGTH = 20;
const MIN_UNIQUE_CHARACTERS = 6;
const STRONG_UNIQUE_CHARACTERS = 10;

const COMMON_PASSWORDS = new Set([
  '123456789012345',
  '1234567890123456',
  'contraseña12345',
  'contraseña123456',
  'password1234567',
  'password12345678',
  'qwertyuiopasdfg',
  'qwertyuiop12345',
  'iloveyou1234567',
  'administrador123',
  'bienvenido12345',
]);

export type PasswordStrengthLevel = 'empty' | 'weak' | 'fair' | 'strong';

export interface PasswordRequirement {
  id: 'length' | 'not-common';
  label: string;
  met: boolean;
}

export interface PasswordEvaluation {
  level: PasswordStrengthLevel;
  /** 0 a 3, para el medidor visual. */
  score: 0 | 1 | 2 | 3;
  requirements: PasswordRequirement[];
}

const countCharacters = (password: string) => Array.from(password).length;
const countUniqueCharacters = (password: string) => new Set(Array.from(password.toLowerCase())).size;

export function isCommonOrRepetitive(password: string): boolean {
  if (!password) return false;
  return COMMON_PASSWORDS.has(password.toLowerCase()) || countUniqueCharacters(password) < MIN_UNIQUE_CHARACTERS;
}

export function evaluatePassword(password: string): PasswordEvaluation {
  const length = countCharacters(password);
  const requirements: PasswordRequirement[] = [
    { id: 'length', label: `Al menos ${PASSWORD_MIN_LENGTH} caracteres`, met: length >= PASSWORD_MIN_LENGTH },
    {
      id: 'not-common',
      label: 'No es una contraseña común ni repetitiva',
      met: length > 0 && !isCommonOrRepetitive(password),
    },
  ];

  if (length === 0) return { level: 'empty', score: 0, requirements };
  if (requirements.some((requirement) => !requirement.met)) return { level: 'weak', score: 1, requirements };

  const isStrong = length >= STRONG_LENGTH && countUniqueCharacters(password) >= STRONG_UNIQUE_CHARACTERS;
  return isStrong ? { level: 'strong', score: 3, requirements } : { level: 'fair', score: 2, requirements };
}
