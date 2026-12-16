# Git

## Ramas

Salen de `main` y vuelven por pull request.

```
feat/users-management
fix/auth-session-expiration
refactor/frontend-architecture
docs/architecture-guidelines
test/users-table
chore/dependency-maintenance
```

backAlexia usa `feature/` en lugar de `feat/`. Cada repositorio conserva su prefijo.

## Commits

[Conventional Commits](https://www.conventionalcommits.org/es/), con el feature o la capa como ámbito:

```
feat(users): agregar listado de usuarios
fix(auth): limpiar la caché al iniciar sesión
refactor(shared): ampliar el cliente HTTP
docs(architecture): definir límites entre módulos
```

Separa los cambios de formato o renombrado de los cambios de comportamiento.

## Antes de abrir un pull request

```bash
pnpm typecheck && pnpm lint && pnpm test && pnpm build
```

- [ ] Describe qué cambia y por qué.
- [ ] Incluye capturas si cambia la interfaz.
- [ ] Señala cambios de contrato, rutas, permisos o dependencias entre features.
- [ ] Actualiza la documentación afectada.

## Precauciones

- No subas `.env` ni credenciales.
- Evita `git reset --hard` y `git push --force` en ramas compartidas.

Este repositorio no tiene integración continua, así que estas validaciones dependen de cada persona. Se recomienda automatizarlas, como en backAlexia.
