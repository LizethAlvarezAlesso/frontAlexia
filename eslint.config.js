import js from '@eslint/js';
import boundaries from 'eslint-plugin-boundaries';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

/**
 * Reglas de arquitectura (se validan en el editor y en CI):
 *   app → layouts → features → shared
 *   - shared NO puede importar de features, layouts ni app.
 *   - features NO pueden importar de layouts ni app.
 *   - Una feature solo puede usar otra si está autorizada en FEATURE_DEPENDENCIES.
 *   - Features y layouts se usan desde fuera solo a través de su index.ts.
 * Ejemplos y motivos: docs/architecture/dependency-rules.md
 */

/** Dependencias autorizadas entre features. Agregar una es una decisión de arquitectura (ADR 0003). */
const FEATURE_DEPENDENCIES = {
  applications: ['auth'],
  clients: ['auth'],
  dashboard: ['auth'],
  modules: ['auth'],
  roles: ['auth'],
  // Permisos por rol: el ícono de cada módulo (aprobado el 2026-12-17).
  permissions: ['auth', 'modules'],
  // Grupos de seguridad: permisos y sesión (aprobado el 2026-12-17); íconos de módulos en el
  // Catálogo autorizado (aprobado el 2026-12-17).
  'security-groups': ['auth', 'modules'],
  // Alta de usuario con roles: lista los roles activos (aprobado el 2026-12-16).
  users: ['auth', 'roles'],
  // Alexia AI: sesión y permisos (aprobado el 2026-12-18).
  'ai-assistant': ['auth'],
};

/** Features que el layout puede mostrar. */
// Alexia AI se monta una vez en el layout y su botón vive en el Navbar (aprobado el 2026-12-18).
const LAYOUT_FEATURES = ['ai-assistant', 'auth', 'modules', 'notifications'];

const publicFeature = (feature) => ({
  to: { element: { type: 'features', fileInternalPath: 'index.ts', ...(feature && { captured: { feature } }) } },
});
const publicLayout = { to: { element: { type: 'layouts', fileInternalPath: 'index.ts' } } };
const sameFeature = { to: { element: { type: 'features', captured: { feature: '{{ from.element.captured.feature }}' } } } };
const sameLayout = { to: { element: { type: 'layouts', captured: { layout: '{{ from.element.captured.layout }}' } } } };
const shared = { to: { element: { type: 'shared' } } };
const app = { to: { element: { type: 'app' } } };

export default tseslint.config(
  { ignores: ['dist', 'node_modules', 'src/shared/api/generated'] },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    languageOptions: { ecmaVersion: 2022, globals: globals.browser },
    plugins: { 'react-hooks': reactHooks, boundaries },
    settings: {
      'import/resolver': { typescript: { project: './tsconfig.app.json' } },
      'boundaries/elements': [
        { type: 'app', pattern: 'src/app' },
        { type: 'layouts', pattern: 'src/layouts/*', capture: ['layout'] },
        { type: 'features', pattern: 'src/features/*', capture: ['feature'] },
        { type: 'shared', pattern: 'src/shared' },
      ],
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      '@typescript-eslint/consistent-type-imports': 'error',

      // Capas: quién puede depender de quién.
      'boundaries/dependencies': [
        'error',
        {
          default: 'disallow',
          message:
            '{{ from.element.type }} no puede importar este archivo de {{ to.element.type }}. Ver docs/architecture/dependency-rules.md',
          policies: [
            { from: { element: { type: 'app' } }, allow: [app, publicLayout, publicFeature(), shared] },
            { from: { element: { type: 'layouts' } }, allow: [sameLayout, ...LAYOUT_FEATURES.map(publicFeature), shared] },
            { from: { element: { type: 'features' } }, allow: [sameFeature, shared] },
            ...Object.entries(FEATURE_DEPENDENCIES).map(([feature, allowed]) => ({
              from: { element: { type: 'features', captured: { feature } } },
              allow: allowed.map(publicFeature),
            })),
            { from: { element: { type: 'shared' } }, allow: shared },
          ],
        },
      ],

      // Nada de imports "profundos" a otra feature o al interior de shared/ui.
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@features/*/*'],
              message: 'Importa otras features solo desde su index: @features/<nombre>.',
            },
            {
              group: ['@shared/ui/*'],
              message: 'Importa los componentes compartidos desde @shared/ui.',
            },
          ],
        },
      ],
    },
  },
  {
    // Las pruebas de integración de app montan páginas y piezas internas directamente.
    files: ['src/app/__tests__/**'],
    rules: { 'boundaries/dependencies': 'off' },
  },
  {
    files: ['vite.config.ts'],
    languageOptions: { globals: globals.node },
    rules: { 'boundaries/dependencies': 'off' },
  },
);
