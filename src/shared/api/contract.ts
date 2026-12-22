import type { paths } from './generated/openapi';

/**
 * Tipos del contrato público del backend, generados desde su OpenAPI con `pnpm api:generate`
 * (necesita el backend corriendo en local). No edites `generated/` a mano: regenera y commitea.
 *
 * Uso en un adaptador http:
 *   type ClientResponse = ApiResponseBody<'/api/v1/clients/{id}', 'get'>;
 */
export type ApiPaths = paths;

type HttpMethod = 'get' | 'post' | 'put' | 'patch' | 'delete';

type Operation<P extends keyof paths, M extends HttpMethod> = NonNullable<paths[P][M]>;

type SuccessStatus = 200 | 201 | 202 | 204;

/** Cuerpo JSON de la respuesta exitosa de una operación. */
export type ApiResponseBody<P extends keyof paths, M extends HttpMethod> =
  Operation<P, M> extends { responses: infer R }
    ? {
        [S in keyof R & SuccessStatus]: R[S] extends { content: { 'application/json': infer B } } ? B : never;
      }[keyof R & SuccessStatus]
    : never;

/** Cuerpo JSON que espera una operación. */
export type ApiRequestBody<P extends keyof paths, M extends HttpMethod> =
  Operation<P, M> extends { requestBody?: { content: { 'application/json': infer B } } } ? B : never;
