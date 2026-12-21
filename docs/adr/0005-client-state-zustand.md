# ADR 0005: Zustand para estado de cliente compartido en el layout

- **Estado:** Propuesta
- **Fecha:** 2026-12-18

## Contexto

Alexia AI vive en dos lugares del layout a la vez (el botón del Navbar y el panel lateral) y su
conversación debe sobrevivir a cerrar el panel, cambiar de módulo o de tema. Ese estado no viene
del servidor: TanStack Query no es la herramienta adecuada, y un Context en el layout volvería a
pintar el Navbar con cada fragmento de una respuesta progresiva.

## Decisión

- Se instala `zustand` (versión exacta) para estado de **cliente** compartido entre partes del
  layout. El primer y por ahora único uso es `features/ai-assistant`.
- El store vive en memoria: nunca se persiste (ni `localStorage`, ni `sessionStorage`, ni
  IndexedDB) y se limpia al cerrar sesión o perder el permiso.
- Los componentes leen con selectores específicos para no repintar de más.
- Conexiones, `AbortController` y temporizadores no se guardan en el store: viven en el servicio de
  comunicación de la feature.
- El estado del servidor sigue en TanStack Query; no se duplica en Zustand.

## Alternativas

- **Context de React:** repintaría a todos sus consumidores en cada fragmento recibido.
- **Store propio con `useSyncExternalStore`:** sin dependencia, pero repite lo que Zustand ya
  resuelve y probó.

## Consecuencias

- Una dependencia más. Agregar otro store requiere justificar por qué no basta TanStack Query ni el
  estado local.
