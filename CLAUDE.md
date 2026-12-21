# CLAUDE.md

Frontend de Alexia: React 19, TypeScript, Vite, Material UI 9, React Router, TanStack Query, React Hook Form y Zod. Monolito modular por features. Índice de documentación: [ARCHITECTURE.md](ARCHITECTURE.md).

## Antes de terminar cualquier cambio

```bash
pnpm typecheck && pnpm lint && pnpm test && pnpm build
```

Nunca afirmes que una validación pasó sin haberla ejecutado. Reporta los errores y límites que queden.

## Antes de modificar

- Revisa `git status`: puede haber trabajo sin commit. No lo sobrescribas.
- Lee el módulo que vas a tocar y otro similar. Sigue el patrón existente antes de proponer uno nuevo.
- Busca en `@shared/ui`, `@shared/hooks` y `@shared/lib` antes de crear algo.

## Arquitectura (ESLint la verifica)

- `app → layouts → features → shared`. Nunca al revés y sin ciclos.
- Un feature usa otro solo si está en `FEATURE_DEPENDENCIES` de `eslint.config.js`, y solo por su `index.ts`. Agregar una dependencia requiere aprobación.
- `shared` no conoce conceptos de negocio. `UsersTable` va en `features/users`; `DataTable`, en `shared/ui`.
- Los componentes no hacen peticiones: página → hook → `<modulo>.api.ts` → `httpClient`.
- No desactives una regla para que el código pase.

## Código

- Código en inglés; interfaz y comentarios en español. Usa los términos del [glosario](docs/architecture/domain-glossary.md).
- Sin `any`. Usa `unknown` para datos sin validar.
- Query keys en `query-keys.ts`, con todos los parámetros que cambian el resultado.
- Colores, espacios y sombras desde el Theme (`palette.*`, `theme.alexia.*`), no valores sueltos. Todo componente nuevo debe verse bien en modo claro y oscuro y con las cinco paletas: nada de colores fijos sin justificación (marcas externas, logotipos).
- Las preferencias de apariencia viven en `app/theme`; el layout las recibe por props. No leas `alexia:theme-preferences` ni importes `app/theme` desde `layouts`, `features` o `shared`.
- Mantén la identidad visual y la accesibilidad: teclado, foco visible, etiquetas y nada que dependa solo del color.
- Al usuario nunca se le muestra `error.message`: usa `ErrorState` o un texto propio.

## Contratos y seguridad

- El contrato lo define el OpenAPI de `backAlexia`. No inventes endpoints ni cambies contratos por tu cuenta.
- Permisos `recurso:acción` (`users:read`), listados `{ items, total }` con página base 0 y errores RFC 9457.
- Sin endpoint, el adaptador es `*.pending.ts`. No presentes datos simulados como reales: usa `DemoDataChip`.
- Ocultar un botón no es seguridad; el backend autoriza.
- Nada secreto en variables `VITE_`, código, logs ni almacenamiento del navegador.

## Requiere autorización

Instalar o actualizar dependencias, cambiar contratos o URLs públicas, hacer commit o push, cambiar de rama y cualquier acción destructiva. No se usan Redux, Axios ni microfrontends. Zustand solo para estado de cliente compartido entre partes del layout (p. ej. Alexia AI, aprobado el 2026-12-18); el estado del servidor va en TanStack Query.

## Documentación

Una decisión de arquitectura relevante va en un ADR (`docs/adr/`). Márcala como "Propuesta" hasta que el equipo la acepte.
