import { httpClient, type ApiRequestBody, type ApiResponseBody } from '@shared/api';
import type { AppModule, NavigationEntry } from '../types';
import type { ModulesQuery, ModulesRepository } from './modules.repository';

/** Contrato OpenAPI de backAlexia: `/api/v1/modules` (admin.modules.*) y `/api/v1/navigation`. */
type ModuleListDto = ApiResponseBody<'/api/v1/modules', 'get'>;
type ModuleDto = ApiResponseBody<'/api/v1/modules', 'post'>;
type CreateModuleDto = ApiRequestBody<'/api/v1/modules', 'post'>;
type UpdateModuleDto = ApiRequestBody<'/api/v1/modules/{id}', 'patch'>;
type NavigationDto = ApiResponseBody<'/api/v1/navigation', 'get'>;

/** El backend lista como máximo 100 por página; el catálogo es pequeño. */
const MAX_PAGE_SIZE = 100;

const toModule = (dto: ModuleDto): AppModule => ({ ...dto });
const toEntry = (dto: NavigationDto['items'][number]): NavigationEntry => ({ ...dto });

function toParams({ page, pageSize, search, filters }: ModulesQuery) {
  const type = filters.find((filter) => filter.columnId === 'type')?.value;
  return {
    page,
    pageSize,
    search: search.trim() || undefined,
    type: type === 'GROUP' || type === 'PAGE' ? type : undefined,
  };
}

export const modulesHttp: ModulesRepository = {
  async list(query, signal) {
    const result = await httpClient.get<ModuleListDto>('/modules', toParams(query), { signal });
    return { items: result.items.map(toModule), total: result.total };
  },
  async listParents(signal) {
    const result = await httpClient.get<ModuleListDto>(
      '/modules',
      { page: 0, pageSize: MAX_PAGE_SIZE, type: 'GROUP' },
      { signal },
    );
    return result.items.map(toModule);
  },
  async create(input) {
    const body: CreateModuleDto = { ...input, sortOrder: input.sortOrder ?? undefined };
    return toModule(await httpClient.post<ModuleDto>('/modules', body));
  },
  async update(id, changes) {
    const body: UpdateModuleDto = changes;
    return toModule(await httpClient.patch<ModuleDto>(`/modules/${encodeURIComponent(id)}`, body));
  },
  remove: (id) => httpClient.delete(`/modules/${encodeURIComponent(id)}`),
  async navigation(signal) {
    const result = await httpClient.get<NavigationDto>('/navigation', undefined, { signal });
    return result.items.map(toEntry);
  },
};
