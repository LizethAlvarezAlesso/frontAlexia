let accessToken: string | null = null;

/**
 * Token de acceso de vida corta, guardado SOLO en memoria.
 * La sesión de larga duración debe vivir en una cookie HttpOnly + Secure + SameSite
 * administrada por el backend; nunca guardes tokens en localStorage ni sessionStorage.
 */
export const tokenStorage = {
  get: (): string | null => accessToken,
  set: (token: string) => {
    accessToken = token;
  },
  clear: () => {
    accessToken = null;
  },
};
