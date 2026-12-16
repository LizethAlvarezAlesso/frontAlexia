import { ApiError, simulateLatency } from '@shared/api';
import { normalizeText } from '@shared/lib';
import type { AppModule, ModuleIcon, ModuleType, NavigationEntry } from '../types';
import type { ModulesRepository } from './modules.repository';

/** Catálogo de demostración: el de la plataforma más las pantallas de ejemplo del frontend. */
interface Seed {
  code: string;
  name: string;
  type: ModuleType;
  icon: ModuleIcon | null;
  sortOrder: number;
  isSystem?: boolean;
}

const SEED: Seed[] = [
  { code: 'dashboard', name: 'Inicio', type: 'PAGE', icon: 'Home', sortOrder: 10, isSystem: true },
  { code: 'applications', name: 'Aplicaciones', type: 'PAGE', icon: 'Apps', sortOrder: 12 },
  { code: 'clients', name: 'Clientes', type: 'PAGE', icon: 'People', sortOrder: 14 },
  { code: 'admin', name: 'Administración', type: 'GROUP', icon: 'Settings', sortOrder: 20, isSystem: true },
  { code: 'admin.users', name: 'Usuarios', type: 'PAGE', icon: 'Group', sortOrder: 10, isSystem: true },
  { code: 'admin.roles', name: 'Roles', type: 'PAGE', icon: 'Badge', sortOrder: 20, isSystem: true },
  { code: 'admin.modules', name: 'Módulos', type: 'PAGE', icon: 'ViewModule', sortOrder: 40, isSystem: true },
  { code: 'admin.audit', name: 'Auditoría', type: 'PAGE', icon: 'History', sortOrder: 60, isSystem: true },
];

type Stored = Omit<AppModule, 'parentName' | 'depth' | 'childrenCount' | 'slug'>;

const parentCodeOf = (code: string) => (code.includes('.') ? code.slice(0, code.lastIndexOf('.')) : null);
const routeOf = (type: ModuleType, code: string) => (type === 'GROUP' ? null : `/${code.replaceAll('.', '/')}`);

let modules: Stored[] = SEED.map((seed, index) => ({
  id: `demo-module-${index + 1}`,
  parentId: null,
  description: null,
  route: routeOf(seed.type, seed.code),
  isVisible: true,
  isActive: true,
  isSystem: false,
  ...seed,
}));
modules = modules.map((module) => {
  const parentCode = parentCodeOf(module.code);
  return { ...module, parentId: modules.find((candidate) => candidate.code === parentCode)?.id ?? null };
});
let nextId = modules.length + 1;

/** Cada padre seguido de sus hijos, por orden y nombre: el orden del menú. */
function inMenuOrder(): Stored[] {
  const visit = (parentId: string | null): Stored[] =>
    modules
      .filter((module) => module.parentId === parentId)
      .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, 'es'))
      .flatMap((module) => [module, ...visit(module.id)]);
  return visit(null);
}

const describe = (module: Stored): AppModule => ({
  ...module,
  slug: module.code.slice(module.code.lastIndexOf('.') + 1),
  depth: module.code.split('.').length,
  parentName: modules.find((candidate) => candidate.id === module.parentId)?.name ?? null,
  childrenCount: modules.filter((candidate) => candidate.parentId === module.id).length,
});

/** Mismo mensaje que daría el backend (`code` en Problem Details), sin pasar por la red. */
const problem = (status: number, code: string) => new ApiError(status, code, { code });

const codeFor = (parentId: string | null, slug: string) => {
  const parent = modules.find((module) => module.id === parentId);
  return parent ? `${parent.code}.${slug}` : slug;
};

/** Módulos en memoria: los cambios duran hasta recargar la página. */
export const modulesMock: ModulesRepository = {
  async list({ page, pageSize, search, filters }) {
    await simulateLatency();
    const type = filters.find((filter) => filter.columnId === 'type')?.value;
    const term = normalizeText(search.trim());
    const items = inMenuOrder()
      .filter((module) => !type || module.type === type)
      .filter((module) => !term || normalizeText(`${module.name} ${module.code}`).includes(term))
      .map(describe);
    return { items: items.slice(page * pageSize, (page + 1) * pageSize), total: items.length };
  },
  async listParents() {
    await simulateLatency(150);
    return inMenuOrder().filter((module) => module.type === 'GROUP').map(describe);
  },
  async create(input) {
    await simulateLatency();
    const code = codeFor(input.parentId, input.slug);
    if (modules.some((module) => module.code === code)) throw problem(409, 'MODULE_ALREADY_EXISTS');
    const siblings = modules.filter((module) => module.parentId === input.parentId);
    const created: Stored = {
      ...input,
      id: `demo-module-${nextId++}`,
      code,
      route: routeOf(input.type, code),
      sortOrder: input.sortOrder ?? Math.max(0, ...siblings.map((module) => module.sortOrder)) + 10,
      isSystem: false,
    };
    modules = [...modules, created];
    return describe(created);
  },
  async update(id, changes) {
    await simulateLatency();
    const current = modules.find((module) => module.id === id);
    if (!current) throw problem(404, 'MODULE_NOT_FOUND');
    const parentId = changes.parentId === undefined ? current.parentId : changes.parentId;
    const slug = changes.slug ?? current.code.slice(current.code.lastIndexOf('.') + 1);
    const code = codeFor(parentId, slug);
    if (code !== current.code && modules.some((module) => module.code === code)) {
      throw problem(409, 'MODULE_ALREADY_EXISTS');
    }
    // El módulo y lo que cuelga de él cambian de código y de ruta juntos.
    const prefix = current.code;
    modules = modules.map((module) => {
      const inside = module.code === prefix || module.code.startsWith(`${prefix}.`);
      const moved = inside ? `${code}${module.code.slice(prefix.length)}` : module.code;
      const base = module.id === id ? { ...module, ...changes, parentId } : module;
      return { ...base, code: moved, route: routeOf(base.type, moved) };
    });
    const updated = modules.find((module) => module.id === id);
    if (!updated) throw problem(404, 'MODULE_NOT_FOUND');
    return describe(updated);
  },
  async remove(id) {
    await simulateLatency();
    if (modules.some((module) => module.parentId === id)) throw problem(409, 'MODULE_HAS_CHILDREN');
    modules = modules.filter((module) => module.id !== id);
  },
  async navigation() {
    await simulateLatency(150);
    const hidden = new Set<string>();
    const entries: NavigationEntry[] = [];
    for (const module of inMenuOrder()) {
      if (!module.isActive || !module.isVisible || (module.parentId && hidden.has(module.parentId))) {
        hidden.add(module.id);
        continue;
      }
      entries.push({
        id: module.id,
        parentId: module.parentId,
        code: module.code,
        name: module.name,
        type: module.type,
        route: module.route,
        icon: module.icon,
      });
    }
    // Un padre sin pantallas visibles no se muestra.
    const withPages = (entry: NavigationEntry): boolean =>
      entry.type === 'PAGE' || entries.some((child) => child.parentId === entry.id && withPages(child));
    return entries.filter(withPages);
  },
};
