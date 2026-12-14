import { env } from '../config/env';
import { tokenStorage } from './tokenStorage';
import type { ApiErrorBody } from './types';

/** Estado usado cuando la petición ni siquiera llegó al servidor. */
export const NETWORK_ERROR_STATUS = 0;

const CSRF_COOKIE_NAME = 'XSRF-TOKEN';
const CSRF_HEADER_NAME = 'X-XSRF-TOKEN';
const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

function readStringMember(details: unknown, member: keyof ApiErrorBody): string | undefined {
  if (typeof details === 'object' && details !== null && member in details) {
    const value = (details as Record<string, unknown>)[member];
    return typeof value === 'string' ? value : undefined;
  }
  return undefined;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  /** Identificador de la petición en el backend (Problem Details), útil para soporte. */
  readonly requestId?: string;
  readonly details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = readStringMember(details, 'code');
    this.requestId = readStringMember(details, 'requestId');
    this.details = details;
  }

  get isNetworkError() {
    return this.status === NETWORK_ERROR_STATUS;
  }
}

type QueryParams = Record<string, string | number | boolean | undefined | null>;

export interface RequestOptions extends Omit<RequestInit, 'body'> {
  params?: QueryParams;
  body?: unknown;
  /** Evita el intento de refresh y el aviso de sesión expirada (login, refresh, logout…). */
  skipAuthRefresh?: boolean;
}

type ClientOptions = Pick<RequestOptions, 'skipAuthRefresh' | 'signal'>;

interface AuthHandlers {
  /** Intenta renovar la sesión. Devuelve true si se renovó. */
  refreshSession?: () => Promise<boolean>;
  /** Se llama cuando la sesión ya no es válida y no se pudo renovar. */
  onUnauthorized?: () => void;
}

let authHandlers: AuthHandlers = {};
let refreshInFlight: Promise<boolean> | null = null;

/**
 * Permite que la feature de autenticación conecte su lógica de sesión
 * sin que shared/api dependa de ella. Devuelve la función de limpieza.
 */
export function configureAuthHandlers(handlers: AuthHandlers) {
  authHandlers = handlers;
  return () => {
    if (authHandlers === handlers) authHandlers = {};
  };
}

function refreshOnce(): Promise<boolean> {
  const { refreshSession } = authHandlers;
  if (!refreshSession) return Promise.resolve(false);
  refreshInFlight ??= refreshSession()
    .catch(() => false)
    .finally(() => {
      refreshInFlight = null;
    });
  return refreshInFlight;
}

function buildUrl(path: string, params?: QueryParams) {
  const url = new URL(`${env.apiUrl}${path}`, window.location.origin);
  Object.entries(params ?? {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, String(value));
  });
  return url.toString();
}

function readCookie(name: string): string | null {
  const prefix = `${name}=`;
  const entry = document.cookie.split('; ').find((cookie) => cookie.startsWith(prefix));
  return entry ? decodeURIComponent(entry.slice(prefix.length)) : null;
}

async function send(path: string, { params, body, headers, method = 'GET', ...init }: RequestOptions) {
  const token = tokenStorage.get();
  const csrfToken = SAFE_METHODS.has(method.toUpperCase()) ? null : readCookie(CSRF_COOKIE_NAME);

  try {
    return await fetch(buildUrl(path, params), {
      ...init,
      method,
      // Envía las cookies HttpOnly de sesión. El backend debe permitir CORS con credenciales.
      credentials: 'include',
      headers: {
        Accept: 'application/json, application/problem+json',
        // Solo con cuerpo: el backend rechaza (400) un Content-Type JSON con el cuerpo vacío.
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(csrfToken ? { [CSRF_HEADER_NAME]: csrfToken } : {}),
        ...headers,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    throw new ApiError(NETWORK_ERROR_STATUS, 'No se pudo conectar con el servidor.');
  }
}

/**
 * Cliente HTTP único basado en Fetch. Aquí viven las cookies, el CSRF,
 * la renovación de sesión y el manejo de errores, para que ninguna feature lo repita.
 */
async function request<T>(path: string, { skipAuthRefresh = false, ...options }: RequestOptions = {}): Promise<T> {
  let response = await send(path, options);

  if (response.status === 401 && !skipAuthRefresh) {
    if (await refreshOnce()) response = await send(path, options);
    if (response.status === 401) {
      tokenStorage.clear();
      authHandlers.onUnauthorized?.();
    }
  }

  if (!response.ok) {
    const details: unknown = await response.json().catch(() => undefined);
    // RFC 9457: `detail` explica el error; `title` y statusText son el respaldo.
    const message =
      readStringMember(details, 'detail') ?? readStringMember(details, 'title') ?? response.statusText;
    throw new ApiError(response.status, message, details);
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export const httpClient = {
  get: <T>(path: string, params?: QueryParams, options?: ClientOptions) =>
    request<T>(path, { ...options, method: 'GET', params }),
  post: <T>(path: string, body?: unknown, options?: ClientOptions) =>
    request<T>(path, { ...options, method: 'POST', body }),
  put: <T>(path: string, body?: unknown, options?: ClientOptions) =>
    request<T>(path, { ...options, method: 'PUT', body }),
  patch: <T>(path: string, body?: unknown, options?: ClientOptions) =>
    request<T>(path, { ...options, method: 'PATCH', body }),
  delete: <T = void>(path: string, options?: ClientOptions) => request<T>(path, { ...options, method: 'DELETE' }),
};
