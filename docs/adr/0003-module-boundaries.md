# ADR 0003: Límites entre módulos verificados por ESLint

- **Estado:** Propuesta. Ya está implementada en `eslint.config.js`; falta que el equipo la revise.
- **Fecha:** 2026-12-15

## Contexto

ESLint ya impedía importar hacia capas superiores, pero cualquier feature podía usar cualquier otro. La regla contra imports internos solo cubría los alias, así que una ruta relativa la evitaba. Con más personas en el proyecto, esas dependencias crecen sin que nadie las decida.

## Decisión

- Las dependencias entre features se autorizan una por una en `FEATURE_DEPENDENCIES`. Hoy solo se permite usar `auth`.
- El layout solo puede usar `auth` y `notifications`.
- Desde fuera, un feature o layout se importa únicamente por su `index.ts`, con alias o ruta relativa.
- Todo lo no autorizado está prohibido.

## Alternativas

- **Permitir cualquier feature por su `index.ts`:** es lo que había; oculta el acoplamiento.
- **Prohibir toda dependencia entre features:** obligaría a mover los permisos a `shared`, que no debe conocer la sesión.
- **Paquetes en un monorepo:** límites más fuertes, con un costo de herramientas que hoy no se justifica.

## Consecuencias

- Una dependencia nueva aparece como un cambio visible en la revisión.
- Cada módulo que use permisos debe registrarse en la lista.
- Los ciclos dentro de una misma capa no se detectan. Se propone `eslint-plugin-import-x`, pendiente de autorización.
- Las pruebas de `src/app/__tests__` están exentas.
