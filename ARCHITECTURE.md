# Arquitectura de frontAlexia

Punto de entrada a la documentación técnica. frontAlexia es un **monolito modular** organizado por features: una sola aplicación React, dividida en módulos de negocio con límites que ESLint hace cumplir.

```
app → layouts → features → shared
```

Cada capa solo puede importar de las que están a su derecha. `app` compone, `layouts` da la estructura visual, `features` contiene el negocio y `shared` es genérico.

## Dónde está cada cosa

| Quiero… | Documento |
|---|---|
| Entender las capas y el flujo de datos | [Frontend](docs/architecture/frontend.md) |
| Saber qué puede importar qué | [Reglas de dependencia](docs/architecture/dependency-rules.md) |
| Nombrar un concepto de negocio | [Glosario de dominio](docs/architecture/domain-glossary.md) |
| Crear un módulo | [Guía: crear un feature](docs/guides/creating-a-feature.md) |
| Nombrar archivos y código | [Nomenclatura](docs/standards/naming-conventions.md) |
| Consumir o proponer un endpoint | [Contratos de API](docs/standards/api-contracts.md) |
| Crear o reutilizar componentes | [Componentes](docs/standards/component-guidelines.md) |
| Decidir dónde vive un estado | [Estado](docs/standards/state-management.md) |
| Trabajar con sesión, permisos o secretos | [Seguridad](docs/standards/security.md) |
| Escribir pruebas | [Pruebas](docs/standards/testing.md) |
| Ramas y commits | [Git](docs/standards/git-workflow.md) |
| Coordinar con backend o base de datos | [Backend](docs/architecture/backend-guidelines.md) · [PostgreSQL](docs/architecture/database-guidelines.md) |

Guías de módulos: [DataTable](src/shared/ui/DataTable/README.md) · [Autenticación](src/features/auth/README.md)

## Decisiones

| ADR | Decisión | Estado |
|---|---|---|
| [0001](docs/adr/0001-feature-based-architecture.md) | Arquitectura por features en un monolito modular | Aceptada |
| [0002](docs/adr/0002-server-state-management.md) | TanStack Query para el estado del servidor | Aceptada |
| [0003](docs/adr/0003-module-boundaries.md) | Límites entre módulos verificados por ESLint | Propuesta |

Para cambiar una decisión aceptada, escribe un ADR nuevo que la reemplace.
