/** Conversión de valores crudos, compartida por filtros y ordenamiento. */

const DAY_KEY = /^\d{4}-\d{2}-\d{2}$/;

export const isBlank = (value: unknown): boolean => value === null || value === undefined || value === '';

/** Acepta números y textos numéricos (PostgreSQL entrega `numeric` como texto). */
export function toNumber(value: unknown): number | null {
  if (typeof value === 'number') return Number.isNaN(value) ? null : value;
  if (typeof value === 'bigint') return Number(value);
  if (typeof value !== 'string' || value.trim() === '') return null;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? null : parsed;
}

export const isDayKey = (value: unknown): value is string => typeof value === 'string' && DAY_KEY.test(value);

/** `YYYY-MM-DD` es un día local; `new Date()` lo leería como medianoche UTC y lo correría un día. */
export function toDate(value: unknown): Date | null {
  if (isDayKey(value)) {
    const [year, month, day] = value.split('-').map(Number);
    return new Date(year, month - 1, day);
  }
  if (!(value instanceof Date) && typeof value !== 'string' && typeof value !== 'number') return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Día calendario local como `YYYY-MM-DD`: se compara alfabéticamente. */
export function toDayKey(value: unknown): string | null {
  if (isDayKey(value)) return value;
  const date = toDate(value);
  if (!date) return null;
  const pad = (part: number, length = 2) => String(part).padStart(length, '0');
  return `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
