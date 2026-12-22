# ADR 0001: Arquitectura por features en un monolito modular

- **Estado:** Aceptada
- **Fecha:** 2026-12-15 (documenta una decisión anterior)

## Contexto

Alexia reúne varios módulos administrativos que crecerán con el equipo: usuarios, clientes, aplicaciones, notificaciones y, más adelante, analítica y agentes de IA. Comparten sesión, permisos, diseño y navegación, y se despliegan juntos.

## Decisión

Una sola aplicación con cuatro capas (`app`, `layouts`, `features`, `shared`) y un feature por capacidad de negocio. Cada feature agrupa su acceso a datos, hooks, componentes, páginas y rutas, y expone una API pública en `index.ts`.

## Alternativas

- **Carpetas por tipo técnico** (`components/`, `hooks/`): simple al inicio, pero un cambio de negocio se dispersa por todo el proyecto.
- **Microfrontends:** despliegue independiente a cambio de duplicar dependencias, coordinar versiones y complicar la sesión. No hay equipos que lo necesiten.
- **Clean Architecture estricta:** más capas y conversiones de las que justifica una interfaz administrativa.

## Consecuencias

- Un módulo se entiende y se modifica en un solo lugar.
- Los límites dependen de reglas automáticas (ADR 0003).
- Hay que decidir con criterio qué sube a `shared`.
- Si un módulo necesitara separarse, su API pública ya define el corte.
