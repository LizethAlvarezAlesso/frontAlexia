/** Texto comparable: sin acentos, en minúsculas y sin espacios sobrantes. */
export const normalizeText = (value: string) =>
  value.normalize('NFD').replace(/\p{Diacritic}/gu, '').trim().toLowerCase();

/** Hasta dos iniciales para un avatar. */
export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/);
  const last = words.length > 1 ? words[words.length - 1] : '';
  return `${words[0]?.charAt(0) ?? ''}${last.charAt(0)}`.toUpperCase();
}
