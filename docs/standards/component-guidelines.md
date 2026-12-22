# Componentes

## ¿`shared` o feature?

Un componente va en `shared/ui` si es genérico **y** ya lo necesita más de un módulo, o si es una pieza básica de la interfaz. Que "podría reutilizarse" no basta.

| `shared/ui` | Feature |
|---|---|
| `DataTable` | `UsersTable` |
| `StatusChip` | `ClientStatusChip` |
| `ConfirmDialog` | `ClientFormDialog` |

## Qué usar

| Necesidad | Componente |
|---|---|
| Pantalla administrativa | `ModulePageLayout` |
| Listado | `DataTable` ([guía](../../src/shared/ui/DataTable/README.md)) |
| Estado con texto, icono y color | `StatusChip` |
| Error de una sección | `ErrorState` |
| Sin resultados | `EmptyState` |
| Carga | `Skeleton` si conoces la forma; si no, `LoadingState` |
| Confirmación | `ConfirmDialog` |
| Aviso breve | `useNotify` |
| Campos de formulario | `FormTextField`, `FormSelect`, `FormCheckbox`, `FormPasswordField` |
| Datos simulados | `DemoDataChip` |

Distingue siempre entre carga, error y vacío. Un error nunca debe verse como "no hay resultados".

## Presentación y composición

- **Páginas:** conectan hooks con componentes.
- **Componentes:** reciben datos y callbacks. No llaman a la API ni consultan permisos para decidir acciones: si un callback no llega, la acción no se muestra.

## DataTable

Con datos del servidor, la fuente de verdad es React Query. La tabla no guarda copias. Tras una edición, prefiere invalidar la lista: el cambio puede mover la fila de página o sacarla del filtro.

## Formularios

React Hook Form con Zod. El esquema define las reglas y los tipos (`z.infer`).

- Bloquea el envío mientras se guarda.
- Pide confirmación si hay cambios sin guardar. Ejemplo: `ClientFormDialog`.
- La validación del frontend ayuda a la persona; la que protege es la del backend.

## Diseño

- Los valores visuales están en `shared/theme/tokens.ts` y llegan por el Theme. Los estilos globales de MUI van en `app/theme/components.ts`.
- Identidad: azul principal `#0E3B57` y gris principal `#B4B4B4` (manual de marca), superficies blancas y estilo sobrio. El logotipo (`AlexiaLogo`) conserva sus colores con cualquier paleta.

## Accesibilidad

El objetivo es WCAG 2.2 AA. No se ha hecho una auditoría completa, así que no se declara cumplimiento.

- Todo se puede usar con teclado, con foco visible.
- Los botones de icono llevan `aria-label` o `Tooltip`.
- El estado no depende solo del color. Para texto de estado usa `statusText.*`, no `success.main`.
- Áreas táctiles de 44 px (`theme.alexia.layout.touchTarget`).
- Las animaciones respetan `prefers-reduced-motion`.
