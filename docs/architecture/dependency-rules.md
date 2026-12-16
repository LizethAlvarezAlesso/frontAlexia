# Reglas de dependencia

Se configuran en [eslint.config.js](../../eslint.config.js) con `eslint-plugin-boundaries`. `pnpm lint` falla si se incumplen, tanto con alias como con rutas relativas.

| Desde | Puede importar |
|---|---|
| `app` | `app`, `shared` y el `index.ts` de layouts y features |
| `layouts` | El mismo layout, `shared` y el `index.ts` de `auth` y `notifications` |
| `features` | El mismo feature, `shared` y el `index.ts` de los features autorizados |
| `shared` | Solo `shared` y paquetes externos |

## Dependencias autorizadas entre features

| Feature | Puede usar | Motivo |
|---|---|---|
| `applications`, `clients`, `dashboard`, `users` | `auth` | Permisos (`usePermissions`, `CanAccess`) y roles |

`auth` y `notifications` no dependen de ningún feature. Para agregar una dependencia, edita `FEATURE_DEPENDENCIES` y explica el motivo en el pull request. Antes, considera si lo compartido es genérico (va en `shared`) o si la página debería componerse en `app`.

## Ejemplos

```ts
// En features/users
import { useAuth } from '@features/auth';                     // ✅ autorizado y por index.ts
import { useUsers } from '../hooks/useUsers';                 // ✅ mismo feature, import directo
import { useSession } from '@features/auth/hooks/useSession'; // ❌ interno de otro feature
import { useSession } from '../../auth/hooks/useSession';     // ❌ lo mismo, con ruta relativa
import { clientsRoutes } from '@features/clients';            // ❌ dependencia no autorizada
import { AdminLayout } from '@layouts/AdminLayout';           // ❌ capa superior

// En shared
import { useAuth } from '@features/auth';                     // ❌ shared no conoce features
```

Dentro de un feature importa directamente el archivo, no su propio `index.ts`: evita ciclos. Los componentes compartidos se importan siempre desde `@shared/ui`.

## Cuando `shared` necesita algo de un feature

Se invierte la dependencia: `shared` ofrece un punto de configuración y el feature lo conecta. Así, `httpClient` renueva la sesión sin conocer `auth`, porque `AuthProvider` llama a `configureAuthHandlers`.

## Límites de la verificación

- **Ciclos dentro de una misma capa:** boundaries no los detecta. En la auditoría de diciembre de 2026 no había ninguno. Se recomienda `eslint-plugin-import-x` (`import-x/no-cycle`), que ya usa backAlexia; no está instalado.
- **Pruebas de integración:** `src/app/__tests__` está exento porque monta páginas internas.

Para probar una regla sin crear archivos:

```bash
echo "export { useAuth } from '@features/auth';" | pnpm exec eslint --stdin --stdin-filename src/shared/ui/x.ts
```
