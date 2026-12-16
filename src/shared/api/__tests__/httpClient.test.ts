import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError, configureAuthHandlers, httpClient, tokenStorage } from '..';

const fetchMock = vi.fn<typeof fetch>();

const json = (body: unknown, init?: ResponseInit) => new Response(JSON.stringify(body), init);
const getRequest = (call = 0) => {
  const [url, init] = fetchMock.mock.calls[call];
  return { url: new URL(String(url)), init: init ?? {}, headers: (init?.headers ?? {}) as Record<string, string> };
};
/** Nunca responde: solo termina cuando se aborta, como haría el navegador. */
const hang: typeof fetch = (_url, init) =>
  new Promise((_resolve, reject) => {
    init?.signal?.addEventListener('abort', () => reject(init.signal?.reason as Error));
  });

beforeEach(() => vi.stubGlobal('fetch', fetchMock));
afterEach(() => {
  vi.unstubAllGlobals();
  fetchMock.mockReset();
  tokenStorage.clear();
});

describe('httpClient: petición', () => {
  it('arma la URL y omite los parámetros vacíos', async () => {
    fetchMock.mockResolvedValue(json({ items: [], total: 0 }));
    await httpClient.get('/clients', { page: 0, search: '', status: undefined });
    expect(getRequest().url.pathname).toBe('/api/v1/clients');
    expect(getRequest().url.search).toBe('?page=0');
  });

  it('envía JSON solo cuando hay cuerpo', async () => {
    fetchMock.mockImplementation(() => Promise.resolve(json({})));
    await httpClient.post('/clients', { name: 'Ana' });
    await httpClient.post('/auth/logout');
    expect(getRequest(0).headers['Content-Type']).toBe('application/json');
    expect(getRequest(0).init.body).toBe('{"name":"Ana"}');
    expect(getRequest(1).headers).not.toHaveProperty('Content-Type');
  });

  it('deja que el navegador defina el Content-Type de FormData', async () => {
    fetchMock.mockResolvedValue(json({}));
    const form = new FormData();
    form.append('name', 'Ana');
    await httpClient.post('/files', form);
    expect(getRequest().init.body).toBe(form);
    expect(getRequest().headers).not.toHaveProperty('Content-Type');
  });
});

describe('httpClient: respuesta', () => {
  it.each([204, 202])('acepta una respuesta %i sin contenido', async (status) => {
    fetchMock.mockResolvedValue(new Response(null, { status }));
    await expect(httpClient.delete('/clients/1')).resolves.toBeUndefined();
  });

  it('normaliza Problem Details (RFC 9457)', async () => {
    const problem = { detail: 'Too many requests', code: 'RATE_LIMITED', requestId: 'req-1' };
    fetchMock.mockResolvedValue(json(problem, { status: 429 }));
    await expect(httpClient.get('/clients')).rejects.toMatchObject({
      name: 'ApiError',
      status: 429,
      message: 'Too many requests',
      code: 'RATE_LIMITED',
      requestId: 'req-1',
    });
  });

  it('si el error no es JSON, toma el identificador de la cabecera', async () => {
    fetchMock.mockResolvedValue(
      new Response('<html>', { status: 502, statusText: 'Bad Gateway', headers: { 'X-Request-Id': 'req-2' } }),
    );
    await expect(httpClient.get('/clients')).rejects.toMatchObject({
      status: 502,
      message: 'Bad Gateway',
      requestId: 'req-2',
    });
  });

  it('rechaza una respuesta exitosa que no es JSON', async () => {
    fetchMock.mockResolvedValue(new Response('<html>'));
    await expect(httpClient.get('/clients')).rejects.toMatchObject({ code: 'INVALID_RESPONSE' });
  });
});

describe('httpClient: red', () => {
  it('convierte un fallo de conexión en un error de red', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));
    const error: unknown = await httpClient.get('/clients').catch((reason: unknown) => reason);
    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).isNetworkError).toBe(true);
  });

  it('corta la petición al agotar el tiempo de espera', async () => {
    fetchMock.mockImplementation(hang);
    await expect(httpClient.get('/clients', undefined, { timeoutMs: 10 })).rejects.toMatchObject({
      code: 'TIMEOUT',
      isNetworkError: true,
    });
  });

  it('propaga la cancelación sin tratarla como error de red', async () => {
    fetchMock.mockImplementation(hang);
    const controller = new AbortController();
    const request = httpClient.get('/clients', undefined, { signal: controller.signal });
    controller.abort();
    await expect(request).rejects.toMatchObject({ name: 'AbortError' });
  });
});

describe('httpClient: sesión', () => {
  it('ante varios 401 renueva una sola vez y repite las peticiones', async () => {
    let isRenewed = false;
    const refreshSession = vi.fn(() => {
      isRenewed = true;
      return Promise.resolve(true);
    });
    const restore = configureAuthHandlers({ refreshSession });
    fetchMock.mockImplementation(() => Promise.resolve(isRenewed ? json({ ok: true }) : new Response(null, { status: 401 })));

    await expect(Promise.all([httpClient.get('/a'), httpClient.get('/b')])).resolves.toEqual([{ ok: true }, { ok: true }]);
    expect(refreshSession).toHaveBeenCalledTimes(1);
    restore();
  });

  it('si no se puede renovar, descarta el token y avisa', async () => {
    const onUnauthorized = vi.fn();
    const restore = configureAuthHandlers({ refreshSession: () => Promise.resolve(false), onUnauthorized });
    tokenStorage.set('vencido');
    fetchMock.mockImplementation(() => Promise.resolve(new Response(null, { status: 401 })));

    await expect(httpClient.get('/a')).rejects.toMatchObject({ status: 401 });
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
    expect(tokenStorage.get()).toBeNull();
    restore();
  });
});
