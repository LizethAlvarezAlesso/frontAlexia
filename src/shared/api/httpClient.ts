import { env } from '../config/env';
import { tokenStorage } from './tokenStorage';
import type { ApiErrorBody } from './types';

/** Estado usado cuando no hubo respuesta: sin conexión o tiempo de espera agotado. */
export const NETWORK_ERROR_STATUS = 0;

const CSRF_COOKIE_NAME = 'XSRF-TOKEN';
const CSRF_HEADER_NAME = 'X-XSRF-TOKEN';
const REQUEST_ID_HEADER = 'X-Request-Id';
const DEFAULT_TIMEOUT_MS = 30_000;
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

  constructor(status: number, message: string, details?: unknown, requestId?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = readStringMember(details, 'code');
    this.requestId = readStringMember(details, 'requestId') ?? requestId;
    this.details = details;
  }

  get isNetworkError() {
    return this.status === NETWORK_ERROR_STATUS;
  }
}

type QueryParams = Record<string, string | number | boolean | undefined | null>;

export interface RequestOptions extends Omit<RequestInit, 'body' | 'headers'> {
  params?: QueryParams;
  /** Se envía como JSON, salvo `FormData` (archivos), que va tal cual. */
  body?: unknown;
  headers?: Record<string, string>;
  /** Tiempo máximo de cada intento, incluida la lectura de la respuesta. Por defecto, 30 s. */
  timeoutMs?: number;
  /** Evita el intento de refresh y el aviso de sesión expirada (login, refresh, logout…). */
  skipAuthRefresh?: boolean;
}

type ClientOptions = Pick<RequestOptions, 'skipAuthRefresh' | 'signal' | 'headers' | 'timeoutMs'>;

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

interface RawResponse {
  response: Response;
  text: string;
}

async function send(
  path: string,
  { params, body, headers, method = 'GET', signal, timeoutMs = DEFAULT_TIMEOUT_MS, ...init }: RequestOptions,
): Promise<RawResponse> {
  const timeout = AbortSignal.timeout(timeoutMs);
  const isFormData = body instanceof FormData;
  const token = tokenStorage.get();
  const csrfToken = SAFE_METHODS.has(method.toUpperCase()) ? null : readCookie(CSRF_COOKIE_NAME);

  try {
    const response = await fetch(buildUrl(path, params), {
      ...init,
      method,
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
      // Envía las cookies HttpOnly de sesión. El backend debe permitir CORS con credenciales.
      credentials: 'include',
      headers: {
        Accept: 'application/json, application/problem+json',
        // Solo con cuerpo JSON: el backend rechaza (400) un Content-Type JSON con el cuerpo vacío,
        // y en FormData el navegador agrega su propio Content-Type con el separador.
        ...(body === undefined || isFormData ? {} : { 'Content-Type': 'application/json' }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(csrfToken ? { [CSRF_HEADER_NAME]: csrfToken } : {}),
        ...headers,
      },
      body: body === undefined || isFormData ? body : JSON.stringify(body),
    });
    return { response, text: await response.text() };
  } catch (error) {
    // Cancelada por quien la pidió (p. ej. React Query): no es un error que mostrar.
    if (signal?.aborted) throw error;
    if (timeout.aborted) {
      throw new ApiError(NETWORK_ERROR_STATUS, 'El servidor tardó demasiado en responder.', { code: 'TIMEOUT' });
    }
    throw new ApiError(NETWORK_ERROR_STATUS, 'No se pudo conectar con el servidor.');
  }
}

/** `undefined` si el cuerpo está vacío o no es JSON (p. ej. la página de error de un proxy). */
function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

/**
 * Cliente HTTP único basado en Fetch. Aquí viven las cookies, el CSRF,
 * la renovación de sesión y el manejo de errores, para que ninguna feature lo repita.
 */
async function request<T>(path: string, { skipAuthRefresh = false, ...options }: RequestOptions = {}): Promise<T> {
  let { response, text } = await send(path, options);

  if (response.status === 401 && !skipAuthRefresh) {
    if (await refreshOnce()) ({ response, text } = await send(path, options));
    if (response.status === 401) {
      tokenStorage.clear();
      authHandlers.onUnauthorized?.();
    }
  }

  const data = parseJson(text);
  const requestId = response.headers.get(REQUEST_ID_HEADER) ?? undefined;

  if (!response.ok) {
    // RFC 9457: `detail` explica el error; `title` y statusText son el respaldo.
    const message =
      readStringMember(data, 'detail') ?? readStringMember(data, 'title') ?? response.statusText;
    throw new ApiError(response.status, message, data, requestId);
  }

  if (data === undefined && text) {
    throw new ApiError(response.status, 'La respuesta no es JSON válido.', { code: 'INVALID_RESPONSE' }, requestId);
  }
  return data as T;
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
