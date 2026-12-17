# ADR 0004: Preferencias de apariencia locales (modo y paleta)

- **Estado:** Propuesta. Implementada; falta que el equipo la revise.
- **Fecha:** 2026-12-16

## Contexto

Las personas quieren elegir modo claro u oscuro y una de cinco paletas corporativas. Ya existía el modo de MUI (`useColorScheme`) con su propia clave en localStorage y un diálogo de preferencias en el layout. El layout no puede importar `app`, y el login debe conservar la identidad Alexia.

## Decisión

- Una sola fuente de verdad: un almacén en memoria (`app/theme/theme-preferences.storage.ts`) guardado en `alexia:theme-preferences`. MUI lee y escribe el modo a través de un `storageManager` conectado a ese almacén, sin una segunda clave.
- `createAppTheme({ palette })` construye y memoiza un tema por paleta; claro y oscuro son `colorSchemes` del mismo tema.
- La composición de `app` (`AdminShell`) inyecta la apariencia al layout por props (`AppearanceSettings`). No se creó un contexto en `shared`.
- Las rutas de autenticación se envuelven en `BrandThemeScope`: un tema Alexia anidado con prefijo de variables `alexia-brand`.
- El panel de apariencia reemplaza al `PreferencesDialog`, que solo cambiaba el modo. Se retira la opción «igual que el dispositivo».

## Alternativas

- **Contexto en `shared/theme-preferences`:** permite un hook en cualquier parte, pero abre una dependencia transversal que hoy nadie necesita.
- **Dos claves (MUI para el modo y otra para la paleta):** duplica la persistencia.
- **Sobrescribir variables CSS por paleta a mano:** sistema paralelo al de MUI.

## Consecuencias

- Las preferencias son del navegador, no de la cuenta: no se sincronizan entre dispositivos y sobreviven al cierre de sesión.
- Una preferencia guardada con «sistema» (clave `mui-mode` anterior) se ignora: la primera carga usa modo claro.
- Mientras se ve el login hay dos juegos de variables CSS (app y marca).
