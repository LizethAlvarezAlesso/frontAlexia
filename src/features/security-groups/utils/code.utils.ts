/** Sugiere un código a partir del nombre: "Planta Norte" → `planta_norte`. */
export function toCode(name: string, maxLength: number): string {
  return name
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^[^a-z]+/, '')
    .replace(/_+$/, '')
    .slice(0, maxLength)
    .replace(/_+$/, '');
}
