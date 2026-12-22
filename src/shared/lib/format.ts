const currency = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });
const number = new Intl.NumberFormat('es-MX');
const date = new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium' });
const shortDate = new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short' });
const relativeTime = new Intl.RelativeTimeFormat('es-MX', { numeric: 'auto' });

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

export const formatCurrency = (value: number) => currency.format(value);
export const formatNumber = (value: number) => number.format(value);
export const formatDate = (value: string | Date) => date.format(new Date(value));
export const formatShortDate = (value: string | Date) => shortDate.format(new Date(value));

/** "hace 5 minutos", "ayer"… A partir de una semana muestra la fecha. */
export function formatRelativeTime(value: string | Date, now = Date.now()): string {
  const elapsed = new Date(value).getTime() - now;
  const distance = Math.abs(elapsed);
  if (distance < MINUTE) return 'ahora';
  if (distance < HOUR) return relativeTime.format(Math.round(elapsed / MINUTE), 'minute');
  if (distance < DAY) return relativeTime.format(Math.round(elapsed / HOUR), 'hour');
  if (distance < 7 * DAY) return relativeTime.format(Math.round(elapsed / DAY), 'day');
  return formatDate(value);
}
