interface ApplicationLink {
  href: string;
  isExternal: boolean;
}

/**
 * El destino vendrá del backend: solo se aceptan rutas internas o URLs https.
 * Descarta esquemas peligrosos (`javascript:`) y rutas protocol-relative (`//sitio`).
 */
export function resolveApplicationLink(href: string | undefined): ApplicationLink | null {
  if (!href) return null;
  if (/^\/(?![/\\])/.test(href)) return { href, isExternal: false };
  try {
    const url = new URL(href);
    return url.protocol === 'https:' ? { href: url.toString(), isExternal: true } : null;
  } catch {
    return null;
  }
}
