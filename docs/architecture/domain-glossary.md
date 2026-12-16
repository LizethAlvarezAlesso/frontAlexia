# Glosario de dominio

Un concepto tiene un solo nombre en todo el ecosistema. El código va en inglés; la interfaz, en español.

| Interfaz | Feature y URL | Tabla | Recurso en permisos | Estado en el frontend |
|---|---|---|---|---|
| Usuarios | `users` | `users` | `users` | Solo lectura, conectado al backend (`/admin/users`) |
| Módulos | `modules` | `config.modules` | `modules` | CRUD conectado al backend (`/admin/modules`); define el menú |
| Clientes | `clients` | `clients` | `clients` | CRUD, datos de ejemplo |
| Aplicaciones | `applications` | `applications` | `applications` | Solo lectura, datos de ejemplo |
| Notificaciones | `notifications` | `notifications` | — | Bandeja, datos de ejemplo |
| Autenticación | `auth` | `external_identities` y sesiones | — | Datos de ejemplo |
| Panel de control | `dashboard` | Sin tabla obligatoria | — | Datos de ejemplo |
| Roles | `roles` | `iam.roles`, `iam.role_permissions` | `roles` | CRUD conectado al backend (`/admin/roles`), con sus permisos |
| Permisos | `permissions` | `permissions` | `permissions` | Solo en el menú |
| Organizaciones | `organizations` | `organizations` | `organizations` | Solo en el menú |
| Proyectos | `projects` | `projects` | `projects` | Solo en el menú |
| Agentes de IA | `ai-agents` | `ai_agents` | `ai-agents` | Solo en el menú |
| Auditoría | `audit` | `audit_logs` | `audit` | Solo en el menú |

Las columnas de tabla y de URL de los módulos sin backend son **propuestas**. El modelo conceptual de backAlexia no incluye todavía `clients`, `notifications`, `projects` ni `ai_agents`, y `organizations` depende de su decisión D4.

Que exista un feature no implica que exista un módulo de backend o una tabla con ese nombre.

## Términos que se confunden

| Término | Significado |
|---|---|
| `User` (en `auth`) | La persona que tiene la sesión abierta, con sus permisos |
| `OrganizationUser` (en `users`) | Una persona con acceso a la organización, tal como aparece en el listado |
| `Client` | Cliente de negocio. No confundir con `httpClient` ni `queryClient` |
| `Application` | Producto del catálogo de Alexia que una persona puede abrir |
| `Role` | Conjunto de permisos con nombre. El código decide con permisos, nunca con roles |
| `Permission` | Acción concreta sobre un recurso: `users:read` |
| `AppModule` (en `modules`) | Entrada del catálogo de módulos: **padre** (agrupa, sin pantalla), **único** (pantalla de primer nivel) o **hijo** (pantalla dentro de un padre). No confundir con un módulo de código del backend |
| `NavigationEntry` | Un módulo tal como aparece en el menú de la persona con sesión, ya filtrado por el backend |

## Agregar un término

Antes de crear un módulo, añádelo aquí y acuerda el nombre con backend.
