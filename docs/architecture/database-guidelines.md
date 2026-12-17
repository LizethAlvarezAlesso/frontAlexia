# Lineamientos para PostgreSQL

El modelo y las migraciones pertenecen a **backAlexia** (`docs/architecture/data-model.md`, en estado propuesto; aún no hay tablas). Este documento reúne las convenciones para que ambos equipos usen los mismos nombres. El frontend nunca depende de la estructura física.

## Convenciones

| Tema | Regla | Origen |
|---|---|---|
| Tablas y columnas | Inglés, `snake_case`, tablas en plural | backAlexia |
| Clave primaria | `id integer GENERATED ALWAYS AS IDENTITY`; la API los envía como enteros JSON. UUID solo para correlación (`request_id`) y familia de tokens | backAlexia |
| Fechas | `timestamptz`, en UTC | backAlexia |
| Auditoría | `created_at`, `updated_at`, `created_by`, `updated_by` donde aporten | backAlexia |
| Desactivación | `is_active` solo si es un concepto de negocio. Sin borrado lógico generalizado | backAlexia |
| Claves foráneas | Explícitas; `ON DELETE RESTRICT`, y `CASCADE` solo en tablas de unión | backAlexia |
| JSONB | Solo configuración flexible y validada | backAlexia |
| Secretos | Nunca en la base: se guarda la referencia a Key Vault | backAlexia |
| Migraciones | Versionadas y revisadas, aplicadas por un proceso aparte | backAlexia |

## Nombres de restricciones e índices (propuesta)

backAlexia aún no los define. Se propone:

| Objeto | Patrón | Ejemplo |
|---|---|---|
| Clave primaria | `pk_<tabla>` | `pk_users` |
| Clave foránea | `fk_<tabla>_<columna>` | `fk_user_roles_user_id` |
| Unicidad | `uq_<tabla>_<columnas>` | `uq_roles_code` |
| Índice | `idx_<tabla>_<columnas>` | `idx_audit_logs_occurred_at` |
| Validación | `ck_<tabla>_<regla>` | `ck_clients_status` |

`uq_users_email` no aplica: en el modelo de backAlexia el correo es un dato de contacto y la identidad es `(issuer, subject)`.

## Índices

Se crean según las consultas reales. Las listas administrativas buscan, filtran, ordenan y paginan, así que conviene revisar el plan de ejecución de cada combinación que la interfaz permita.

## Pendiente de modelar

`clients`, `notifications`, `projects` y `ai_agents` aparecen en la interfaz, pero no en el modelo. No deben crearse hasta que su alcance esté confirmado.
